import test from 'node:test';import assert from 'node:assert/strict';
import{stepCost}from'../packages/engine/walkmove.js';
import{createGeo}from'../packages/engine/geo2d.js';
import{eqInit,eqCheck,eqPlace,EQ_IMPL}from'../packages/engine/equip.js';
const eqState=ids=>{const s={order:['A','B'],equipment:{A:ids.map(id=>({id}))},rng:1,operatives:{},eq:null,deploy:{assign:{A:'left',B:'right'},zones:{}},tp:1};eqInit(s);return s;};
test('Ladders: a climb with a ladder in control range costs the 2" minimum, the way down is free',()=>{
 assert.equal(stepCost({yCm:0},{yCm:7.4}),3);assert.equal(stepCost({yCm:0},{yCm:7.4},true),2);
 assert.equal(stepCost({yCm:7.4},{yCm:0}),1);assert.equal(stepCost({yCm:7.4},{yCm:0},true),0);assert.ok(EQ_IMPL.includes('ladders'));});
test('Ladders: set up against a building at least 2" tall, in own territory, more than 2" apart',()=>{
 const s=eqState(['ladders']),bld={id:'sa',featureType:'stronghold',types:['heavy'],h:3,poly:[[6,6],[12,6],[12,12],[6,12]]},geo={terrain:[bld]};
 assert.deepEqual(s.eq.queue.A.map(i=>i.type),['ladder','ladder']);
 assert.equal(eqCheck(s,'A','ladder',3,9,0,geo).reason,'ladder');
 assert.equal(eqCheck(s,'A','ladder',6.2,9,0,geo).reason,'terrain');
 const ok=eqCheck(s,'A','ladder',5.4,9,0,geo);assert.equal(ok.ok,true);assert.equal(ok.against,'sa');
 eqPlace(s,[],{type:'placeItem',player:'A',item:'ladder-0',x:5.4,y:9},geo);assert.equal(s.eq.markers[0].against,'sa');
 assert.equal(eqCheck(s,'A','ladder',5.4,10,0,geo).reason,'close');
 assert.equal(eqCheck(s,'A','ladder',5.4,11.5,0,{terrain:[{...bld,h:1.5}]}).reason,'ladder','a building under 2" is no use');});
test('Portable Barricade: gives cover only while the target is connected to it; Protective can be asked for',()=>{
 const mk=types=>createGeo([{id:'pb',types,opaque:false,h:1,poly:[[5,4],[5.4,4],[5.4,6],[5,6]],eq:true}],{board:{w:30,h:22}});
 const op=(id,owner,x,y)=>({id,owner,pos:{x,y},baseMm:25,wounds:8,maxWounds:8,move:6,placed:true,order:'conceal'});
 const near={operatives:{a:op('a','A',2,5),t:op('t','B',5.9,5)}},far={operatives:{a:op('a','A',2,5),t:op('t','B',6.3,5)}},P=['light','protective','portable'];
 assert.equal(mk(P).cover(near,'a','t').cover,true);assert.equal(mk(P).cover(far,'a','t').cover,false,'not connected');
 assert.equal(mk(['light']).cover(far,'a','t').cover,true,'a light barricade works at 1"');
 assert.equal(mk(P).cover(near,'a','t',{only:'protective'}).cover,true);assert.equal(mk(['light']).cover(near,'a','t',{only:'protective'}).cover,false);
 const s=eqState(['portable-barricade']);assert.deepEqual(s.eq.queue.A.map(i=>i.type),['portable-barricade']);assert.ok(EQ_IMPL.includes('portable-barricade'));
 assert.equal(eqCheck(s,'A','portable-barricade',6,6,0,{terrain:[]}).ok,true);});
