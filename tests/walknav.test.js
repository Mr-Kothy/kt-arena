import test from 'node:test';import assert from 'node:assert/strict';
import{walkPlacements}from'../packages/engine/walkgeo.js';
import{createWalkNav}from'../packages/engine/walknav.js';
import{createWalkGeo}from'../packages/engine/walkworld.js';
const cs=0.2032,n=50,core=(x,z)=>x>=15&&x<35,mk=(f)=>Buffer.from(Uint8Array.from({length:n*n},(_,i)=>f(i%n,(i/n)|0))).toString('base64');
const door=(x,z)=>x>=15&&x<35&&z>=22&&z<29;
const WALK={cellCm:cs,pieces:{blk:{footprintCm:[n*cs,n*cs],heightCm:10,nx:n,nz:n,levels:[{yCm:0,cells:mk((x,z)=>core(x,z)&&!door(x,z)?255:254),door:mk((x,z)=>door(x,z)?1:0)},{yCm:5,cells:mk((x,z)=>core(x,z)?100:255)}],links:[{from:0,to:1,dyCm:5},{from:1,to:0,dyCm:-5}]}}};
const LAYOUT=[{id:'blk',x:10,y:8,rot:0}],P=walkPlacements(WALK,LAYOUT),T={piece:null,level:0,yCm:0};
const w=n*cs/2.54/2,poly=[[10-w,8-w],[10+w,8-w],[10+w,8+w],[10-w,8+w]],terrain=[{id:'blk',types:['heavy'],opaque:true,poly,h:4}];
const mkW=(start,extra={})=>({r:12.5/25.4,rt:12.5/25.4,polys:[],circles:[],climb:[],climbSet:new Set(),bounds:{x0:.5,y0:.5,x1:29.5,y1:21.5},start,...extra});
const op=(x,y)=>({id:'a1',owner:'A',pos:{x,y},baseMm:25,move:8,wounds:10,maxWounds:10});
test('open table: a straight line with the euclidean cost',()=>{const nav=createWalkNav(WALK,P,mkW([3,3]),25,0,T,8),r=nav.query([6,3]);assert.ok(r&&!r.partial);assert.equal(r.path.length,1);assert.ok(Math.abs(r.cost-3)<1e-6);});
test('through the door: cheaper than climbing over; the path is accepted by validateMove and the cost matches',()=>{
 const W=mkW([7,8.04]),nav=createWalkNav(WALK,P,W,25,0,T,10),r=nav.query([13,8.04]);assert.ok(r&&!r.partial,JSON.stringify(r));assert.ok(Math.abs(r.cost-7)<1e-6,'6 inches + 1 for the door, not 6 + 2 for the climb: '+r.cost);
 const g=createWalkGeo(terrain,{},WALK,LAYOUT),s={operatives:{a1:op(7,8.04)}},v=g.validateMove(s,'a1','reposition',r.path);assert.ok(v.ok,JSON.stringify(v)+JSON.stringify(r.path));assert.equal(v.cost,7);});
test('onto the first floor: path ends there and the cost includes the climb',()=>{const nav=createWalkNav(WALK,P,mkW([7,7.4]),25,0,T,10),r=nav.query([10,7.4]);assert.ok(r&&!r.partial,JSON.stringify(r));assert.ok(r.cost>=3+2-1e-6&&r.cost<5.4,String(r.cost));
 const g=createWalkGeo(terrain,{},WALK,LAYOUT),v=g.validateMove({operatives:{a1:op(7,7.4)}},'a1','reposition',r.path);assert.ok(v.ok,JSON.stringify(v));assert.deepEqual(v.lv,{piece:'blk',level:1});});
test('a point farther than the budget gives the nearest reachable point',()=>{const nav=createWalkNav(WALK,P,mkW([3,3]),25,0,T,4),r=nav.query([20,3]);assert.ok(r&&r.partial);});

test('over a low wall: the grid path climbs over it (cost 2) when going around is longer; a dash is refused by validateMove',()=>{
 const ob=(mm)=>({cellCm:cs,pieces:{low:{footprintCm:[n*cs,n*cs],heightCm:5,nx:n,nz:n,levels:[{yCm:0,cells:mk((x,z)=>x===25?255:254)}],ob:mk((x,z)=>x===25?mm:0),links:[]}}});
 const w=ob(40),p=walkPlacements(w,[{id:'low',x:10,y:8,rot:0}]),nav=createWalkNav(w,p,mkW([9,8]),25,0,T,12),r=nav.query([11,8]);
 assert.ok(r&&!r.partial);assert.ok(Math.abs(r.cost-4)<0.05,'cost '+r.cost);
 const wl=[{id:'low',x:10,y:8,rot:0}],g=createWalkGeo([{id:'low',types:['heavy'],opaque:true,poly:[[8,6],[12,6],[12,10],[8,10]],h:2}],{},w,wl),s={operatives:{a1:op(9,8)}};
 assert.ok(g.validateMove(s,'a1','reposition',[[11,8]]).ok);
 const d=g.validateMove(s,'a1','dash',[[11,8]]);assert.ok(!d.ok,JSON.stringify(d));});

test('nav query with a wanted floor ends on that floor; geo.setWant makes validateMove end there too',()=>{
 const all=(v)=>mk(()=>v),w={cellCm:cs,pieces:{two:{footprintCm:[n*cs,n*cs],heightCm:10,nx:n,nz:n,levels:[{yCm:0,cells:all(254)},{yCm:5,cells:all(100)}],links:[{from:0,to:1,dyCm:5},{from:1,to:0,dyCm:-5}]}}},p=walkPlacements(w,[{id:'two',x:10,y:8,rot:0}]),nav=createWalkNav(w,p,mkW([8.5,8]),25,0,T,10);
 const free=nav.query([10,8]),up=nav.query([10,8],{piece:'two',level:1});assert.ok(free&&up);assert.equal(free.cost,1.5);assert.ok(up.cost>=3.5-1e-6,'climb included: '+up.cost);
 const g=createWalkGeo([{id:'two',types:['heavy'],opaque:true,poly:[[8,6],[12,6],[12,10],[8,10]],h:4}],{},w,[{id:'two',x:10,y:8,rot:0}]),s={operatives:{a1:op(8.5,8)}};
 assert.equal(g.validateMove(s,'a1','reposition',[[10,8]]).lv,null);
 g.setWant({piece:'two',level:1});const v=g.validateMove(s,'a1','reposition',[[10,8]]);assert.ok(v.ok,JSON.stringify(v));assert.deepEqual(v.lv,{piece:'two',level:1});});
