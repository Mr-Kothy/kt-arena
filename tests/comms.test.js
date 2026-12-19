import test from 'node:test';import assert from 'node:assert/strict';
import{eqCommsBonus,eqInit,eqCheck,eqPlace,EQ_IMPL}from'../packages/engine/equip.js';
test('Comms Device: gives nothing without an own marker the operative controls',()=>{
 const o={id:'a',owner:'A'};
 assert.equal(eqCommsBonus({eq:{markers:[]}},o,{contests:()=>true}),0);
 assert.equal(eqCommsBonus({eq:{markers:[{id:'c',type:'comms',owner:'B',x:5,y:5}]}},o,{contests:()=>true}),0,'the opponent marker does not help');
 assert.equal(eqCommsBonus({eq:{markers:[{id:'c',type:'comms',owner:'A',x:5,y:5}]}},o,{contests:()=>false}),0,'the operative is not at the marker');assert.ok(EQ_IMPL.includes('comms-device'));});
test('Comms Device: is set up as a marker in the own territory',()=>{
 const s={order:['A','B'],equipment:{A:[{id:'comms-device'}]},rng:1,operatives:{},eq:null,deploy:{assign:{A:'left',B:'right'},zones:{}},tp:1};
 eqInit(s);assert.deepEqual(s.eq.queue.A.map(i=>i.type),['comms']);
 assert.equal(eqCheck(s,'A','comms',20,5,0,{terrain:[]}).reason,'territory');assert.equal(eqCheck(s,'A','comms',5,5,0,{terrain:[]}).ok,true);
 const ev=[];eqPlace(s,ev,{type:'placeItem',player:'A',item:'comms-0',x:5,y:5},{terrain:[]});assert.equal(s.eq.markers[0].type,'comms');});
