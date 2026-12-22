import{createRng}from'./rng.js';import{validateObjectives,MARKER_R}from'./mission.js';
export const EQUIP_UNIVERSAL=[{id:'ammo-cache'},{id:'razor-wire'},{id:'comms-device'},{id:'mines'},{id:'light-barricades'},{id:'heavy-barricade'},{id:'ladders'},{id:'portable-barricade'},{id:'utility-grenades',sub:{opts:['smoke','stun'],n:2}},{id:'explosive-grenades',sub:{opts:['frag','krak'],n:2}}];
export const MAX_EQUIP=4,START_CP=2;
const pgCamel=t=>t.replace(/-(\w)/g,(m,c)=>c.toUpperCase());
export const optionsOf=(team,type)=>(team.selection||{})[pgCamel(type)+'Options']||null;
export const groupsOf=(team,type)=>(team.selection||{})[pgCamel(type)+'Groups']||null;
export const maxOf=(team,type)=>{const s=team.selection;if(s.fixed.includes(type))return 1;if(s.counts&&s.counts[type]!==undefined)return s.counts[type];const g=groupsOf(team,type);return(s.pick&&(s.pick.exceptions||{})[type])||(g?g.length:1);};
export function validateRoster(team,roster){const s=team.selection,out=[],cnt={};for(const e of roster)cnt[e.type]=(cnt[e.type]||0)+1;
for(const t of s.fixed)if(cnt[t]!==1)out.push({kind:'fixed',type:t});
if(s.pick){let picked=0;for(const t of Object.keys(cnt)){if(s.fixed.includes(t)||(s.counts&&s.counts[t]!==undefined))continue;if(!s.pick.from.includes(t)){out.push({kind:'notAllowed',type:t});continue;}picked+=cnt[t];if(cnt[t]>maxOf(team,t))out.push({kind:'tooMany',type:t,max:maxOf(team,t)});}
if(picked!==s.pick.count)out.push({kind:'pickCount',have:picked,need:s.pick.count});}
if(s.counts)for(const[t,n]of Object.entries(s.counts))if((cnt[t]||0)!==n)out.push({kind:'count',type:t,need:n,have:cnt[t]||0});
for(const e of roster){const opts=optionsOf(team,e.type);if(opts&&(!Number.isInteger(e.option)||e.option<0||e.option>=opts.length))out.push({kind:'option',type:e.type});}
for(const t of Object.keys(cnt)){const g=groupsOf(team,t);if(!g)continue;const used=g.map(()=>0);for(const e of roster.filter(x=>x.type===t)){const gi=g.findIndex(arr=>arr.includes(e.option));if(gi>=0)used[gi]++;}if(used.some(n=>n>1))out.push({kind:'group',type:t});}
const has=(e,w)=>{const o=optionsOf(team,e.type);return!!(o&&o[e.option]&&o[e.option].some(x=>x.startsWith(w)));};
if(roster.filter(e=>has(e,'brazier of holy fire')).length>1)out.push({kind:'limit',id:'brazier'});
if(roster.filter(e=>has(e,'transdimensional isolator')).length>1)out.push({kind:'limit',id:'isolator'});
for(const l of s.weaponLimits||[])if(roster.filter(e=>has(e,l.w)).length>l.max)out.push({kind:'limit',id:l.id});
return out;}
// build 167: weapons. Every operative uses ONE melee and at most ONE ranged weapon (profiles of one weapon, written "name (profile)", count as one weapon). The weapon is the one in roster entry e.w = {ranged:'Name', melee:'Name'} (names without the profile);
// when the entry has no choice, the first weapon of that type in the datacard is used. weaponChoices() lists what an entry can choose from (after the roster option); autoRoster(team, rnd) with a random function chooses at random (the quick start).
const wBase=n=>String(n).replace(/\s*\(([^)]*)\)\s*$/,'');
const wOptionFilter=(team,e,d)=>{const opts=optionsOf(team,e.type),keep=opts&&opts[e.option]?opts[e.option]:null;return keep?d.weapons.filter(w=>keep.some(k=>w.name.toLowerCase().startsWith(k))):d.weapons;};
export function weaponChoices(team,e){const d=team.operatives.find(o=>o.id===e.type),out={ranged:[],melee:[]};if(!d)return out;for(const w of wOptionFilter(team,e,d)){const b=wBase(w.name),a=out[w.type];if(a&&!a.includes(b))a.push(b);}return out;}
export function oneOfEachType(ws,pref){const chosen={};for(const w of ws){if(chosen[w.type]===undefined)chosen[w.type]=wBase(w.name);}
if(pref)for(const t of Object.keys(chosen)){if(pref[t]&&ws.some(w=>w.type===t&&wBase(w.name)===pref[t]))chosen[t]=pref[t];}
return ws.filter(w=>wBase(w.name)===chosen[w.type]);}
export function autoRoster(team,rnd){const s=team.selection,r=s.fixed.map(type=>({type}));
if(s.counts)for(const[t,n]of Object.entries(s.counts))for(let i=0;i<n;i++)r.push({type:t,option:optionsOf(team,t)?0:undefined});
if(s.pick){const out=[];for(const t of s.pick.from){const g=groupsOf(team,t);if(g)g.forEach(arr=>out.push({type:t,option:arr[0]}));else out.push({type:t,option:optionsOf(team,t)?0:undefined});}
// teams that may field one type several times (pick.exceptions) and have too few distinct types: add copies, cycling through the options
for(const[t,mx]of Object.entries(s.pick.exceptions||{})){const o=optionsOf(team,t);for(let k=1;k<mx&&out.length<s.pick.count;k++)out.push({type:t,option:o?k%o.length:undefined});}
for(const e of out.slice(0,s.pick.count))r.push(e);}
const res=r.map(e=>e.option===undefined?{type:e.type}:e);
if(typeof rnd==='function')for(const e of res){const ch=weaponChoices(team,e),w={};for(const t of['ranged','melee'])if(ch[t].length>1)w[t]=ch[t][Math.floor(rnd()*ch[t].length)];if(Object.keys(w).length)e.w=w;}
return res;}
export function validateEquipment(team,picks){const out=[],allowed=[...EQUIP_UNIVERSAL.map(e=>e.id),...(team.equipment||[])],seen=new Set();
if(picks.length>MAX_EQUIP)out.push({kind:'tooMany'});
for(const p of picks){if(!allowed.includes(p.id))out.push({kind:'notAllowed',id:p.id});if(seen.has(p.id))out.push({kind:'dup',id:p.id});seen.add(p.id);
const def=EQUIP_UNIVERSAL.find(e=>e.id===p.id);if(def&&def.sub){const sub=p.sub||[];if(sub.length!==def.sub.n||sub.some(x=>!def.sub.opts.includes(x)))out.push({kind:'sub',id:p.id});}}
return out;}
const PG_PREFIX=/^(Sanctifier|Canoptek Macrocyte|Canoptek|Battleclade) /;
export function buildOperatives(team,roster,owner){const out=[];roster.forEach((e,i)=>{const d=team.operatives.find(o=>o.id===e.type);
const weapons=oneOfEachType(wOptionFilter(team,e,d).map(w=>({...w,wr:[...(w.wr||[])]})),e.w);
out.push({id:owner+i,owner,typeId:d.id,name:d.name.replace(PG_PREFIX,''),apl:d.apl,move:d.move,save:d.save,wounds:d.wounds,baseMm:d.baseMm,keywords:d.keywords,weapons,pos:{x:-10,y:-10}});});return out;}
const PG_ORDER=['teams','roll','decide','objectives','crit','zone','roster','revealRoster','equip','revealEquip','ready'];
export function createPregame({seed=1,mode='pvp',fixedMarkers=null,teams={}}){const solo=mode==='joint';
return{seed,rng:seed>>>0,mode,solo,players:solo?['A','N']:['A','B'],human:solo?['A']:['A','B'],step:'teams',teams:{A:teams.A||null,B:teams.B||null},roll:null,winner:null,initiative:null,crit:null,
fixedMarkers:fixedMarkers?fixedMarkers.map(m=>({...m})):null,markers:fixedMarkers?fixedMarkers.map(m=>({...m})):[],assign:null,rosters:{},equipment:{},cur:'A'};}
const pgOther=(pg,p)=>pg.players.find(x=>x!==p);
function pgAfter(pg,step){let i=PG_ORDER.indexOf(step)+1;for(;i<PG_ORDER.length;i++){const s=PG_ORDER[i];if(s==='objectives'&&pg.fixedMarkers)continue;if(s==='crit'&&pg.solo)continue;if((s==='decide'||s==='zone')&&pg.solo)continue;break;}pg.step=PG_ORDER[i];pg.cur='A';}
export const markerPlan=pg=>{const first=pgOther(pg,pg.initiative);return[{player:first,role:'centre'},{player:pg.initiative,role:null},{player:first,role:null}];};
export function pgAct(pgIn,a,ctx={}){const pg=structuredClone(pgIn);const bad=m=>{throw new Error(m);};
switch(a.type){
case'setTeam':if(pg.step!=='teams')bad('step');if(!pg.human.includes(a.player))bad('player');pg.teams[a.player]=a.team;return pg;
case'confirmTeams':if(pg.step!=='teams'||pg.human.some(p=>!pg.teams[p]))bad('teams');pgAfter(pg,'teams');return pg;
case'roll':{if(pg.step!=='roll')bad('step');const r=createRng(pg.rng);let x=0,y=0;while(x===y){x=r.d6();y=r.d6();}pg.rng=r.state;pg.roll=[x,y];pg.winner=x>y?pg.players[0]:pg.players[1];
if(pg.solo){pg.initiative=pg.winner;pg.assign={A:'left',N:'right'};pgAfter(pg,'decide');}else pg.step='decide';return pg;}
case'decide':if(pg.step!=='decide')bad('step');if(!pg.players.includes(a.holder))bad('holder');pg.initiative=a.holder;pgAfter(pg,'decide');return pg;
case'placeMarker':{if(pg.step!=='objectives')bad('step');const plan=markerPlan(pg)[pg.markers.length];if(!plan)bad('done');const R=MARKER_R,cl=15;let role=plan.role,x=a.x,y=a.y;
if(role==='centre')x=cl;else{const used=pg.markers.map(m=>m.role);role=x<cl?'A':'B';if(used.includes(role))role=role==='A'?'B':'A';if((role==='A')!==(x<cl))return bad('territory');}
const mk={id:'obj-'+(role==='centre'?'c':role.toLowerCase()),role,x,y},probs=validateObjectives([...pg.markers,mk],{w:30,h:22},ctx.terrain||[]);if(probs.length)bad('marker '+probs[0].kind+(probs[0].other?' '+probs[0].other:''));
pg.markers.push(mk);if(pg.markers.length===3)pgAfter(pg,'objectives');return pg;}
case'rollCrit':{if(pg.step!=='crit')bad('step');const r=createRng(pg.rng);pg.crit=r.d3();pg.rng=r.state;pgAfter(pg,'crit');return pg;}
case'selectZone':{if(pg.step!=='zone')bad('step');const zs=ctx.zones?Object.keys(ctx.zones):['left','right'];if(!zs.includes(a.zone))bad('zone');pg.assign={[pg.initiative]:a.zone,[pgOther(pg,pg.initiative)]:zs.find(z=>z!==a.zone)};pgAfter(pg,'zone');return pg;}
case'setRoster':{if(pg.step!=='roster'||a.player!==pg.cur)bad('step');const probs=validateRoster(ctx.teams[pg.teams[a.player]],a.roster);if(probs.length)bad('roster '+probs[0].kind);pg.rosters[a.player]=a.roster;
const i=pg.human.indexOf(a.player);if(i+1<pg.human.length)pg.cur=pg.human[i+1];else pg.step='revealRoster';return pg;}
case'ack':if(pg.step==='revealRoster'||pg.step==='revealEquip'){pgAfter(pg,pg.step);return pg;}bad('step');break;
case'setEquipment':{if(pg.step!=='equip'||a.player!==pg.cur)bad('step');const probs=validateEquipment(ctx.teams[pg.teams[a.player]],a.picks);if(probs.length)bad('equipment '+probs[0].kind);pg.equipment[a.player]=a.picks;
const i=pg.human.indexOf(a.player);if(i+1<pg.human.length)pg.cur=pg.human[i+1];else pg.step='revealEquip';return pg;}
default:bad('action');}}
export function pregameToGame(pg,ctx){const ops=[];for(const p of pg.human)ops.push(...buildOperatives(ctx.teams[pg.teams[p]],pg.rosters[p],p));
return{seed:pg.rng,players:pg.players.map(id=>({id})),operatives:ops,firstInitiative:pg.initiative,turningPoints:pg.solo?99:4,startCp:START_CP,equipment:pg.equipment,teams:Object.fromEntries(pg.human.map(h=>[h,pg.teams[h]])),
deploy:{zones:ctx.zones,owners:pg.human,assign:pg.assign},mission:pg.solo?null:{markers:pg.markers,critOp:pg.crit},markers:pg.markers};}
