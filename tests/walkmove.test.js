import test from 'node:test';import assert from 'node:assert/strict';
import{walkPlacements}from'../packages/engine/walkgeo.js';
import{routeWalk,stepCost}from'../packages/engine/walkmove.js';
const cs=0.2032,n=50,core=(x,z)=>x>=15&&x<35&&z>=15&&z<35,mk=(f)=>Buffer.from(Uint8Array.from({length:n*n},(_,i)=>f(i%n,(i/n)|0))).toString('base64');
const mkWalk=(links)=>({cellCm:cs,pieces:{blk:{footprintCm:[n*cs,n*cs],heightCm:10,nx:n,nz:n,levels:[{yCm:0,cells:mk((x,z)=>core(x,z)?255:254)},{yCm:5,cells:mk((x,z)=>core(x,z)?100:255)}],links}}});
const W=mkWalk([{from:0,to:1,dyCm:5},{from:1,to:0,dyCm:-5}]),P=walkPlacements(W,[{id:'blk',x:10,y:8,rot:0}]),T={piece:null,level:0,yCm:0};
const edge=10-n*cs/2/2.54;
test('walking on the open table costs nothing extra',()=>{const r=routeWalk(W,P,[3,3],[[6,3]],T,25);assert.ok(r.ok&&r.extra===0&&r.end.piece===null);});
test('stepping from the table onto the first floor costs the climb (at least 2) and ends on it',()=>{const r=routeWalk(W,P,[10-3,8],[[10,8]],T,25);assert.ok(r.ok,JSON.stringify(r));assert.equal(r.extra,2);assert.equal(r.end.level,1);});
test('and back down: a 5 cm drop is free of charge',()=>{const r=routeWalk(W,P,[10,8],[[7,8]],{piece:'blk',level:1,yCm:5},25);assert.ok(r.ok,JSON.stringify(r));assert.equal(r.extra,0);assert.equal(r.end.piece,null);});
test('without a climb link the first floor cannot be entered',()=>{const W0=mkWalk([]),P0=walkPlacements(W0,[{id:'blk',x:10,y:8,rot:0}]);const r=routeWalk(W0,P0,[7,8],[[10,8]],T,25);assert.ok(!r.ok);assert.equal(r.reason,'no climb link');});
test('a base too wide for the floor is refused, a point inside no floor too',()=>{const r=routeWalk(W,P,[7,8],[[10,8]],T,25),r2=routeWalk(W,P,[3,3],[[10,8]],T,100);assert.ok(r.ok);assert.ok(!r2.ok);});
test('step cost rules: up at least 2 rounded up, down only beyond 2',()=>{const a={yCm:0},up=(h)=>stepCost(a,{yCm:h*2.54}),dn=(h)=>stepCost({yCm:h*2.54},a);assert.equal(up(1),2);assert.equal(up(2.9),3);assert.equal(dn(1.5),0);assert.equal(dn(3.4),2);});

test('door cells: walking through a door costs 1 more, once; the same corridor without the flag is free',()=>{
 const mkD=(flag)=>{const w=mkWalk([{from:0,to:1,dyCm:5},{from:1,to:0,dyCm:-5}]),L0=w.pieces.blk.levels[0],c=Uint8Array.from(Buffer.from(L0.cells,'base64')),d=new Uint8Array(n*n);
  for(let z=22;z<29;z++)for(let x=15;x<35;x++){c[z*n+x]=254;d[z*n+x]=1;}
  L0.cells=Buffer.from(c).toString('base64');if(flag)L0.door=Buffer.from(d).toString('base64');return w;};
 for(const[flag,extra]of[[true,1],[false,0]]){const w=mkD(flag),p=walkPlacements(w,[{id:'blk',x:10,y:8,rot:0}]);
  const r=routeWalk(w,p,[8.2,8.04],[[11.8,8.04]],T,25);assert.ok(r.ok,JSON.stringify(r));assert.equal(r.extra,extra);assert.equal(r.end.piece,null);}
 const w=mkD(true),p=walkPlacements(w,[{id:'blk',x:10,y:8,rot:0}]);const o=routeWalk(w,p,[8.2,7.5],[[11.8,7.5]],T,25);assert.ok(o.ok&&o.extra===2,'beside the door there is no passage on the ground, only the climb over the top');});
test('a wall one cell thick cannot be hopped over between samples',()=>{
 const c=mk((x,z)=>x===25?255:254),w={cellCm:cs,pieces:{thin:{footprintCm:[n*cs,n*cs],heightCm:3,nx:n,nz:n,levels:[{yCm:0,cells:c},{yCm:5,cells:mk(()=>255)}],links:[]}}},p=walkPlacements(w,[{id:'thin',x:10,y:8,rot:0}]);
 assert.ok(!routeWalk(w,p,[8.95,8],[[11.05,8]],T,25).ok,'the path crosses the wall cell');
 assert.ok(!routeWalk(w,p,[8.95,7],[[11.05,7]],T,25).ok,'also at another height of the wall');
 assert.ok(routeWalk(w,p,[8.95,8],[[9.8,8]],T,25).ok,'same side is fine');});

test('low obstacles: a wall up to 3 inches can be climbed over (cost up min 2, down free), a higher one cannot',()=>{
 const mkO=(mm)=>{const c=mk((x,z)=>x===25?255:254),ob=mk((x,z)=>x===25?mm:0);return{cellCm:cs,pieces:{low:{footprintCm:[n*cs,n*cs],heightCm:5,nx:n,nz:n,levels:[{yCm:0,cells:c}],ob,links:[]}}};};
 const w=mkO(40),p=walkPlacements(w,[{id:'low',x:10,y:8,rot:0}]);assert.equal(p.length,1);
 const r=routeWalk(w,p,[8.95,8],[[11.05,8]],T,25);assert.ok(r.ok,JSON.stringify(r));assert.equal(r.extra,2);assert.ok(r.vault);
 const hi=mkO(100),ph=walkPlacements(hi,[{id:'low',x:10,y:8,rot:0}]);assert.ok(!routeWalk(hi,ph,[8.95,8],[[11.05,8]],T,25).ok);
 const tall=mkO(75),pt=walkPlacements(tall,[{id:'low',x:10,y:8,rot:0}]);const r3=routeWalk(tall,pt,[8.95,8],[[11.05,8]],T,25);assert.ok(r3.ok);assert.equal(r3.extra,3+1);
});

test('a sample point exactly on top of the low wall is skipped, not refused',()=>{
 const c=mk((x,z)=>x===25?255:254),w={cellCm:cs,pieces:{low:{footprintCm:[n*cs,n*cs],heightCm:5,nx:n,nz:n,levels:[{yCm:0,cells:c}],ob:mk((x,z)=>x===25?40:0),links:[]}}},p=walkPlacements(w,[{id:'low',x:10,y:8,rot:0}]);
 const r=routeWalk(w,p,[9,8],[[11,8]],T,25);assert.ok(r.ok,JSON.stringify(r));assert.equal(r.extra,2);
 assert.ok(!routeWalk(w,p,[9,8],[[10.04,8]],T,25).ok,'cannot end on top of the wall');});

test('endAt: the floor the player picked decides where the base ends when both ground and first floor are possible',()=>{
 const all=(v)=>mk(()=>v),w={cellCm:cs,pieces:{two:{footprintCm:[n*cs,n*cs],heightCm:10,nx:n,nz:n,levels:[{yCm:0,cells:all(254)},{yCm:5,cells:all(100)}],links:[{from:0,to:1,dyCm:5},{from:1,to:0,dyCm:-5}]}}},p=walkPlacements(w,[{id:'two',x:10,y:8,rot:0}]);
 const a=routeWalk(w,p,[9,8],[[9.5,8]],T,25);assert.equal(a.end.piece,null);assert.equal(a.extra,0);
 const b=routeWalk(w,p,[9,8],[[9.5,8]],T,25,0,{endAt:{piece:'two',level:1}});assert.ok(b.ok,JSON.stringify(b));assert.equal(b.end.level,1);assert.equal(b.extra,2);assert.ok(b.matched);
 const c=routeWalk(w,p,[9,8],[[9.5,8]],T,25,0,{endAt:{piece:'two',level:7}});assert.ok(c.ok&&!c.matched&&c.end.piece===null);});
