import test from 'node:test';import assert from 'node:assert/strict';
import{walkPlacements}from'../packages/engine/walkgeo.js';
import{routeWalk,ladderHop}from'../packages/engine/walkmove.js';
import{createWalkNav}from'../packages/engine/walknav.js';
// a 6" x 6" building: a wall ring without floor cells, ground floor and one upper floor (7 cm, 2.8") inside, climb link between them
const cells=v=>Buffer.from(Uint8Array.from({length:36},(_,k)=>{const x=k%6,z=Math.floor(k/6);return x>0&&x<5&&z>0&&z<5?v:255;})).toString('base64');
const walk={cellCm:2.54,pieces:{b:{footprintCm:[15.24,15.24],nx:6,nz:6,levels:[{yCm:0,cells:cells(100)},{yCm:7,cells:cells(100)}],links:[{from:0,to:1}]}}};
const places=walkPlacements(walk,[{id:'b',x:10,y:10,rot:0}]),lad={id:'l',type:'ladder',x:6.6,y:10,against:'b'};
const table={piece:null,level:0,yCm:0};
test('Ladder: a base can hop over the wall to the upper floor only with a ladder, for 2"',()=>{
 assert.equal(routeWalk(walk,places,[6,10],[[8.5,10]],table,25,0,{}).ok,false);
 const r=routeWalk(walk,places,[6,10],[[8.5,10]],table,25,0,{ladders:[lad]});assert.equal(r.ok,true);assert.equal(r.end.piece,'b');assert.equal(r.extra,2);
 assert.equal(ladderHop([lad],0.49,[6,10],[8.5,10],table,{piece:'b',level:1,yCm:7}),true);assert.equal(ladderHop([lad],0.49,[3,10],[8.5,10],table,{piece:'b',level:1,yCm:7}),false,'too far from the ladder');});
test('Ladder: the path finder climbs with a ladder and the route is accepted by the move check',()=>{
 const W={bounds:{x0:0.5,y0:0.5,x1:29.5,y1:21.5},start:[6,10],r:0.49,rt:0.49,polys:[],circles:[]},up={piece:'b',level:1};
 const nav=createWalkNav(walk,places,W,25,0,table,12,[lad]),res=nav.query([9,10],up);
 assert.ok(res&&!res.partial,'a path to the upper floor exists');
 const chk=routeWalk(walk,places,[6,10],res.path,table,25,0,{ladders:[lad],endAt:up});assert.equal(chk.ok,true);assert.equal(chk.end.level,1);});
