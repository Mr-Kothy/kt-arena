import test from 'node:test';import assert from 'node:assert/strict';
import{walkPlacements}from'../packages/engine/walkgeo.js';
import{routeWalk,ladderHop}from'../packages/engine/walkmove.js';
// Ladders with a TOP (marker.top = [x, y], marker.topLevel; made by client/demo-ui-93.js from the ladder spots): a base climbs up when it starts within 1" of the ladder and lands on the level of the spot within 1" of the top; down the other way round.
// The same 6" x 6" building as in walk-ladder.test.js: a wall ring without floor cells, ground floor and one upper floor (7 cm) inside.
const cells=v=>Buffer.from(Uint8Array.from({length:36},(_,k)=>{const x=k%6,z=Math.floor(k/6);return x>0&&x<5&&z>0&&z<5?v:255;})).toString('base64');
const walk={cellCm:2.54,pieces:{b:{footprintCm:[15.24,15.24],nx:6,nz:6,levels:[{yCm:0,cells:cells(100)},{yCm:7,cells:cells(100)}],links:[{from:0,to:1}]}}};
const places=walkPlacements(walk,[{id:'b',x:10,y:10,rot:0}]);
const table={piece:null,level:0,yCm:0},up={piece:'b',level:1,yCm:7};
const mk=(extra)=>({id:'l',type:'ladder',x:6.6,y:10,against:'b',...extra});
test('Ladder with a top: up only when landing within 1 inch of the top and on the level of the spot',()=>{
 const l=mk({top:[8.2,10],topLevel:1});
 assert.equal(ladderHop([l],0.49,[6,10],[8.5,10],table,up),true,'0.3 inch from the top');
 assert.equal(ladderHop([l],0.49,[6,10],[9.4,10],table,up),false,'1.2 inch from the top');
 assert.equal(ladderHop([mk({top:[8.2,10],topLevel:0})],0.49,[6,10],[8.5,10],table,up),false,'the spot belongs to another level');
 assert.equal(ladderHop([l],0.49,[3,10],[8.5,10],table,up),false,'too far from the ladder at the start');});
test('Ladder with a top: down only when starting within 1 inch of the top',()=>{
 const l=mk({top:[8.2,10],topLevel:1});
 assert.equal(ladderHop([l],0.49,[8.5,10],[6,10],up,table),true);
 assert.equal(ladderHop([l],0.49,[9.4,10],[6,10],up,table),false,'starts 1.2 inch from the top');});
test('Ladder with a top: the move check accepts the climb and ends on the upper floor',()=>{
 const l=mk({top:[8.2,10],topLevel:1}),r=routeWalk(walk,places,[6,10],[[8.5,10]],table,25,0,{ladders:[l]});
 assert.equal(r.ok,true);assert.equal(r.end.piece,'b');assert.equal(r.end.level,1);
 assert.equal(routeWalk(walk,places,[6,10],[[8.5,10]],table,25,0,{}).ok,false,'without the ladder the wall stops it');});
test('Ladder without a top (old marker): the old rule, landing within 2.4 inches of the marker',()=>{
 const l=mk({});
 assert.equal(ladderHop([l],0.49,[6,10],[8.5,10],table,up),true);
 assert.equal(ladderHop([l],0.49,[6,10],[9.4,10],table,up),false,'3.0 inch from the marker');});
