import{polysOverlap}from'./terrain.js';import{ptPoly,polyX,inPoly}from'./geo2d.js';import{createRng}from'./rng.js';import{markerControl}from'./mission.js';
export const EQ_IMPL=['ammo-cache','razor-wire','comms-device','mines','light-barricades','heavy-barricade','portable-barricade','ladders','utility-grenades','explosive-grenades','purity-seals','imperial-cult-symbols','ecclesiarchy-texts','nanoscarab-caskets','phase-shifter','sanctification-orbs','matrix-manipulator','awakened-obelisk-nodes'];
// razor-wire: Exposed + Obstructing (+1" when a move crosses it, see createGeo); portable-barricade: Light + Protective + Portable (cover only while connected, Save +1 in cover,
// Move with Barricade action in demo-ui-54). The sizes of razor wire (3 x 0.5") and portable barricade (2 x 0.5") are estimates.
export const EQ_PIECES={'light-barricade':{w:2,h:0.5,types:['light'],ht:1,opaque:false},'heavy-barricade':{w:3,h:0.7,types:['heavy'],ht:2,opaque:true},'razor-wire':{w:3,h:0.5,types:['exposed','obstructing'],ht:0.5,opaque:false},'portable-barricade':{w:2,h:0.5,types:['light','protective','portable'],ht:1,opaque:false}};
const EQ_ITEMS={'ammo-cache':['ammo'],'razor-wire':['razor-wire'],'comms-device':['comms'],'mines':['mine'],'light-barricades':['light-barricade','light-barricade'],'heavy-barricade':['heavy-barricade'],'portable-barricade':['portable-barricade'],'ladders':['ladder','ladder']};
const EQ_MR=20/25.4/2,eqR=o=>o.baseMm/2/25.4;
export const EQ_BUILDINGS=['stronghold','large-ruin','small-ruin'];
const eqInBld=(t,x,y)=>EQ_BUILDINGS.includes(t.featureType)&&!t.eq&&inPoly([x,y],t.poly);
export const eqHas=(s,p,id)=>((s.equipment||{})[p]||[]).some(e=>e.id===id);
export const eqFree=(s,p,k)=>(s.eq.use[p]||{})[k]!==s.tp;
// Comms Device: +3" to the distance of SUPPORT rules that refer to friendly operatives, while the operative controls its own team's marker
export function eqCommsBonus(s,o,geo){if(!s.eq||!o||o.removed)return 0;for(const m of s.eq.markers)if(m.type==='comms'&&m.owner===o.owner&&geo.contests(s,o.id,m)&&markerControl(s,geo,m)===o.owner)return 3;return 0;}
export function eqInit(s){s.eq={queue:{},markers:[],terrain:[],smokes:[],use:{},gren:{}};
for(const p of s.order){s.eq.use[p]={};const items=[];for(const e of(s.equipment||{})[p]||[])for(const t of EQ_ITEMS[e.id]||[])items.push(t);s.eq.queue[p]=items.map((t,i)=>({id:t+'-'+i,type:t}));
const g={smoke:0,stun:0},ug=((s.equipment||{})[p]||[]).find(e=>e.id==='utility-grenades');if(ug)for(const x of ug.sub||[])g[x]++;s.eq.gren[p]=g;}
{const rng=createRng(s.rng);s.awk={};for(const p of s.order)if(eqHas(s,p,'awakened-obelisk-nodes'))s.awk[p]=rng.d3();s.rng=rng.state;}
for(const p of s.order){const ex=((s.equipment||{})[p]||[]).find(e=>e.id==='explosive-grenades');if(!ex)continue;const c={frag:0,krak:0};for(const x of ex.sub||[])c[x]++;
const W=[];if(c.frag)W.push({name:'Frag grenade',type:'ranged',atk:4,hit:4,dmg:[2,4],wr:[{id:'range',x:6},{id:'blast',x:2},{id:'saturate'},{id:'limited',x:c.frag}],eq:true});
if(c.krak)W.push({name:'Krak grenade',type:'ranged',atk:4,hit:4,dmg:[4,5],wr:[{id:'range',x:6},{id:'piercing',x:1},{id:'saturate'},{id:'limited',x:c.krak}],eq:true});
for(const o of Object.values(s.operatives))if(o.owner===p&&o.typeId!=='cherub')o.weapons=[...o.weapons,...W.map(w=>({...w,wr:w.wr.map(r=>({...r}))}))];}}
export const eqPoly=(pc,x,y,rot)=>{const w=pc.w/2,h=pc.h/2,a=(rot||0)*Math.PI/180,c=Math.cos(a),sn=Math.sin(a);return[[-w,-h],[w,-h],[w,h],[-w,h]].map(([u,v])=>[x+u*c-v*sn,y+u*sn+v*c]);};
const eqPolyDist=(A,B)=>polysOverlap(A,B)?0:Math.min(...A.map(p=>ptPoly(p,B)),...B.map(p=>ptPoly(p,A)));
export function eqCheck(s,p,type,x,y,rot,geo){const side=s.deploy.assign[p],base=(geo&&geo.terrain)||[],terr=[...base,...s.eq.terrain.filter(t=>!base.includes(t))],mk=type==='ammo'||type==='mine'||type==='comms'||type==='ladder';
const pts=mk?[[x-EQ_MR,y-EQ_MR],[x+EQ_MR,y+EQ_MR]]:eqPoly(EQ_PIECES[type],x,y,rot),xs=pts.map(q=>q[0]),ys=pts.map(q=>q[1]);
if(![x,y].every(Number.isFinite)||Math.min(...xs)<0||Math.max(...xs)>30||Math.min(...ys)<0||Math.max(...ys)>22)return{ok:false,reason:'board'};
if(type==='heavy-barricade'){const z=s.deploy.zones[side];if(Math.min(...xs)<z.x0-4||Math.max(...xs)>z.x1+4||Math.min(...ys)<z.y0-4||Math.max(...ys)>z.y1+4)return{ok:false,reason:'range'};}
else{if(side==='left'&&Math.max(...xs)>15)return{ok:false,reason:'territory'};if(side==='right'&&Math.min(...xs)<15)return{ok:false,reason:'territory'};}
// Ladder: upright against a building at least 2" tall (touching its wall), more than 2" from other equipment terrain features (other ladders included)
if(type==='ladder'){let best=null;for(const t of terr){if(t.eq||!EQ_BUILDINGS.includes(t.featureType)||!(t.h>=2))continue;const d=inPoly([x,y],t.poly)?0:ptPoly([x,y],t.poly);if(d<EQ_MR)return{ok:false,reason:'terrain'};if(d<=EQ_MR+0.4&&(!best||d<best.d))best={d,id:t.id};}
if(!best)return{ok:false,reason:'ladder'};
for(const m of s.eq.markers)if(m.type==='ladder'&&Math.hypot(m.x-x,m.y-y)<=2)return{ok:false,reason:'close'};
for(const t of s.eq.terrain)if(ptPoly([x,y],t.poly)<=2)return{ok:false,reason:'close'};
return{ok:true,poly:null,inside:false,against:best.id};}
if(mk){for(const t of terr)if(!eqInBld(t,x,y)&&ptPoly([x,y],t.poly)<EQ_MR)return{ok:false,reason:'terrain'};}
else{for(const t of terr)if(polysOverlap(pts,t.poly))return{ok:false,reason:'terrain'};for(const t of s.eq.terrain)if(eqPolyDist(pts,t.poly)<=2)return{ok:false,reason:'close'};}
if(type==='mine'){for(const m of[...s.eq.markers,...((s.mission&&s.mission.markers)||[])])if(Math.hypot(m.x-x,m.y-y)-2*EQ_MR<=2)return{ok:false,reason:'close'};}
return{ok:true,poly:mk?null:pts,inside:mk&&terr.some(t=>eqInBld(t,x,y))};}
export const eqPending=(s,p)=>(s.eq.queue[p]||[]);
export function eqPlace(s,ev,a,geo){const q=s.eq.queue[a.player],idx=q.findIndex(i=>i.id===a.item),it=q[idx];
if(a.type==='placeItem'){const v=eqCheck(s,a.player,it.type,a.x,a.y,a.rot||0,geo);if(!v.ok)throw new Error('illegal item: '+v.reason);
if(v.poly){const pc=EQ_PIECES[it.type];s.eq.terrain.push({id:'eq-'+a.player+'-'+it.id,featureType:it.type,types:[...pc.types],opaque:pc.opaque,poly:v.poly,h:pc.ht,owner:a.player,eq:true});}
else s.eq.markers.push({id:'eq-'+a.player+'-'+it.id,type:it.type,owner:a.player,x:a.x,y:a.y,rot:a.rot||0,inside:!!v.inside,...(v.against?{against:v.against}:{})});ev.push({t:'item',player:a.player,type:it.type,x:a.x,y:a.y});}
q.splice(idx,1);}
export function eqAmmoTargets(s,o,geo){return s.eq.markers.filter(m=>m.type==='ammo'&&m.owner===o.owner&&m.usedTp!==s.tp&&geo.contests(s,o.id,m)&&markerControl(s,geo,m)===o.owner).map(m=>m.id);}
export function eqStunTargets(s,o,geo){if(!(s.eq.gren[o.owner]||{}).stun)return[];return geo.shootTargets(s,o.id,{}).filter(t=>geo.distance(s,o.id,t)<=6);}
export function eqSmokeOk(s,o){return((s.eq.gren[o.owner]||{}).smoke||0)>0;}
const eqLos=(geo,x1,y1,x2,y2)=>!(geo.terrain||[]).some(t=>t.opaque&&polyX([x1,y1],[x2,y2],t.poly));
export function eqAction(s,ev,o,a,geo){const rng=createRng(s.rng);
if(a.kind==='ammoResupply'){const m=s.eq.markers.find(x=>x.id===a.marker);m.usedTp=s.tp;o.ammoTp=s.tp;ev.push({t:'ammo',operativeId:o.id});}
else if(a.kind==='stunGrenade'){s.eq.gren[o.owner].stun--;const t=s.operatives[a.target],valid=new Set(geo.shootTargets(s,o.id,{})),grp=Object.values(s.operatives).filter(q=>!q.removed&&q.placed!==false&&(q.id===t.id||Math.hypot(q.pos.x-t.pos.x,q.pos.y-t.pos.y)-eqR(q)-eqR(t)<=1));
for(const q of grp){const d=rng.d6(),need=valid.has(q.id)?2:3,ok=d>=need;if(ok)q.stun=true;ev.push({t:'stunTest',operativeId:q.id,roll:d,ok});}}
else if(a.kind==='smokeGrenade'){const x=a.x,y=a.y;if(![x,y].every(Number.isFinite))throw new Error('illegal action: path required');if(Math.hypot(x-o.pos.x,y-o.pos.y)>6+eqR(o)||!eqLos(geo,o.pos.x,o.pos.y,x,y)||(geo.terrain||[]).some(t=>ptPoly([x,y],t.poly)<0.01&&!t.types.includes('vantage')))throw new Error('illegal action: smoke position');
s.eq.gren[o.owner].smoke--;s.eq.smokes.push({id:'sm'+s.eq.smokes.length+'-'+s.tp,x,y,owner:o.owner,tp:s.tp,left:null});ev.push({t:'smoke',operativeId:o.id,at:[x,y]});}
s.rng=rng.state;}
export function eqSmoke(s,att,tgt){if(!s.eq||!s.eq.smokes.length)return false;const R=1;const within=(o,m)=>Math.hypot(o.pos.x-m.x,o.pos.y-m.y)+eqR(o)<=R;const g=Math.hypot(att.pos.x-tgt.pos.x,att.pos.y-tgt.pos.y)-eqR(att)-eqR(tgt);
return g>2&&s.eq.smokes.some(m=>within(att,m)||within(tgt,m));}
export function eqEndActivation(s){for(const m of s.eq.smokes)if(m.left!==null)m.left--;s.eq.smokes=s.eq.smokes.filter(m=>m.left===null||m.left>0);}
export function eqBeginTp(s,ev){if(!s.eq)return;const rng=createRng(s.rng);s.eq.smokes=s.eq.smokes.filter(m=>m.left===null);for(const m of s.eq.smokes)m.left=rng.d3();
for(const p of s.order){if(eqHas(s,p,'ecclesiarchy-texts')&&s.sermon&&s.sermon[p]){const or=s.operatives[s.sermon[p]];if(or&&!or.removed){const r=rng.d6()+rng.d6()+rng.d6();if(r<or.wounds){s.cp[p]++;ev.push({t:'eqCp',player:p,roll:r});}}}}s.rng=rng.state;}
export function eqActivate(s,ev,o){if(eqHas(s,o.owner,'nanoscarab-caskets')&&o.wounds<o.maxWounds){const rng=createRng(s.rng),h=Math.min(rng.d3(),o.maxWounds-o.wounds);s.rng=rng.state;o.wounds+=h;ev.push({t:'heal',operativeId:o.id,amount:h});}}
export function eqMines(s,ev,geo){const rng=createRng(s.rng);let hit=false;for(const m of s.eq.markers.filter(x=>x.type==='mine'&&!x.gone)){for(const o of Object.values(s.operatives)){if(o.removed||o.placed===false)continue;if(geo.contests(s,o.id,m)){const d=rng.d3()+3;o.wounds-=d;m.gone=true;hit=true;ev.push({t:'mine',operativeId:o.id,damage:d,at:[m.x,m.y]});break;}}}
s.eq.markers=s.eq.markers.filter(m=>!m.gone);s.rng=rng.state;return hit;}
