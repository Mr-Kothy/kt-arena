import test from'node:test';import assert from'node:assert/strict';
import{createGame,legalActions,applyAction,createGeo}from'../packages/engine/index.js';
import{pfWorld,pfNav,pfSnap,pfClip,pfCost,pfPlan,pfGhost,pfOk,pfClear,pfSplit}from'../client/pathfind.js';
const wpn={name:'gun',type:'ranged',atk:4,hit:3,dmg:[3,4],wr:[]};
const O=(id,owner,x,y,extra={})=>({id,owner,apl:2,move:6,wounds:7,save:4,weapons:[wpn],baseMm:32,pos:{x,y},...extra});
const box=(x0,y0,x1,y1,types=['heavy'])=>({id:'t',types,poly:[[x0,y0],[x1,y0],[x1,y1],[x0,y1]]});
const B={w:30,h:22};
function start(ops,terrain=[]){let s=createGame({seed:3,players:[{id:'A'},{id:'B'}],operatives:ops,firstInitiative:'A'});const g=createGeo(terrain,{board:B});
while(s.phase==='strategy')s=applyAction(s,{type:'passGambit',player:s.turn},g).state;
const o=legalActions(s,g).find(a=>a.type==='activate'&&a.operativeId==='A0'&&a.order==='engage');s=applyAction(s,o,g).state;return{s,g};}
test('navigation goes around a wall and every segment is clear',()=>{const{s,g}=start([O('A0','A',2,10),O('B0','B',28,10)],[box(5,6,6,14)]);
const W=pfWorld(s,g,'A0'),nav=pfNav(W,30),r=nav.query([9,10]);assert.ok(r);assert.ok(r.cost>7);let p=W.start;for(const q of r.path){assert.ok(pfClear(W,p,q));p=q;}
assert.equal(pfCost(W.start,r.path),r.cost);assert.equal(nav.query([4,10]).cost,2);});
test('snap pushes a point out of terrain and enemy bases',()=>{const{s,g}=start([O('A0','A',2,10),O('B0','B',20,10)],[box(5,6,8,14)]);const W=pfWorld(s,g,'A0'),p=pfSnap(W,[6.5,10]);assert.ok(p&&pfOk(W,p));const e=pfSnap(W,[20.1,10]);assert.ok(e&&pfOk(W,e));});
test('clip keeps the cost within the budget',()=>{const c=pfClip([0,0],[[3.4,0],[3.4,4]],5);assert.ok(c.cost<=5);assert.equal(pfClip([0,0],[[3,0]],6).path.length,1);});
test('split divides a path at a given length',()=>{const[a,b]=pfSplit([0,0],[[4,0],[4,4]],6);assert.equal(a.length,2);assert.ok(Math.abs(a[1][1]-2)<1e-9);assert.equal(b.length,1);});
test('plan: reposition alone, reposition plus dash, and too far',()=>{const{s,g}=start([O('A0','A',2,10),O('B0','B',28,10)]);
assert.deepEqual(pfPlan(s,g,'A0',[[7,10]]).steps.map(x=>x.kind),['reposition']);
const p2=pfPlan(s,g,'A0',[[10,10]]);assert.equal(p2.ok,true);assert.deepEqual(p2.steps.map(x=>x.kind),['reposition','dash']);assert.equal(p2.ap,2);
assert.equal(pfPlan(s,g,'A0',[[14,10]]).ok,false);});
test('plan: dash only after reposition is used, and charge when ending next to an enemy',()=>{let{s,g}=start([O('A0','A',2,10),O('B0','B',9,10)]);
const ch=pfPlan(s,g,'A0',[[7.3,10]]);assert.equal(ch.ok,true);assert.deepEqual(ch.steps.map(x=>x.kind),['charge']);
({s,g}=start([O('A0','A',2,10),O('B0','B',28,10)]));s=applyAction(s,{type:'performAction',kind:'reposition',operativeId:'A0',path:[[6,10]]},g).state;
const d=pfPlan(s,g,'A0',[[8,10]]);assert.deepEqual(d.steps.map(x=>x.kind),['dash']);assert.equal(pfPlan(s,g,'A0',[[10,10]]).ok,false);});
test('ghost clamps a too-long drag to the farthest reachable point',()=>{const{s,g}=start([O('A0','A',2,10),O('B0','B',28,10)],[box(8,5,9,15)]);const W=pfWorld(s,g,'A0'),nav=pfNav(W,14);
const gh=pfGhost(s,g,'A0',nav,W,[20,10]);assert.equal(gh.ok,true);assert.equal(gh.clipped,true);assert.ok(gh.plan.cost<=9);
const near=pfGhost(s,g,'A0',nav,W,[5,12]);assert.equal(near.ok,true);assert.ok(!near.clipped);});
test('ghost refuses a point inside terrain by moving it outside',()=>{const{s,g}=start([O('A0','A',2,10),O('B0','B',28,10)],[box(5,6,8,14)]);const W=pfWorld(s,g,'A0'),nav=pfNav(W,14),gh=pfGhost(s,g,'A0',nav,W,[6.5,10]);assert.equal(gh.ok,true);assert.ok(pfOk(W,gh.end));});
test('far target beyond the search range goes to the nearest reachable point',()=>{const{s,g}=start([O('A0','A',2,10),O('B0','B',28,10)],[box(8,3,9,17)]);const W=pfWorld(s,g,'A0'),nav=pfNav(W,6),gh=pfGhost(s,g,'A0',nav,W,[20,10]);assert.equal(gh.ok,true);assert.equal(gh.clipped,true);assert.ok(gh.plan.cost<=9);});
