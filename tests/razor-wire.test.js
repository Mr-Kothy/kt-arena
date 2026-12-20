import test from 'node:test';import assert from 'node:assert/strict';
import{createGeo}from'../packages/engine/geo2d.js';
import{eqInit,eqCheck,EQ_IMPL}from'../packages/engine/equip.js';
const op=(id,owner,x,y)=>({id,owner,pos:{x,y},baseMm:25,wounds:8,maxWounds:8,move:6,apl:2,placed:true,keywords:[]});
const wire={id:'rw',featureType:'razor-wire',types:['exposed','obstructing'],opaque:false,h:0.5,poly:[[5,4.75],[8,4.75],[8,5.25],[5,5.25]],eq:true};
test('Razor Wire: crossing it costs 1" extra, going around does not',()=>{const s={operatives:{a:op('a','A',6.5,3),e:op('e','B',25,18)}};
 const g=createGeo([wire],{board:{w:30,h:22}}),g0=createGeo([],{board:{w:30,h:22}});
 const across=g.validateMove(s,'a','reposition',[[6.5,7]]);assert.equal(across.ok,true);assert.equal(across.cost,g0.validateMove(s,'a','reposition',[[6.5,7]]).cost+1);
 assert.equal(g.validateMove(s,'a','reposition',[[9,3],[9,7]]).cost,g0.validateMove(s,'a','reposition',[[9,3],[9,7]]).cost);});
test('Razor Wire: is set up as terrain in the own territory, not blocking movement',()=>{
 const s={order:['A','B'],equipment:{A:[{id:'razor-wire'}]},rng:1,operatives:{},eq:null,deploy:{assign:{A:'left',B:'right'},zones:{}},tp:1};
 eqInit(s);assert.deepEqual(s.eq.queue.A.map(i=>i.type),['razor-wire']);assert.ok(EQ_IMPL.includes('razor-wire'));
 assert.equal(eqCheck(s,'A','razor-wire',20,5,0,{terrain:[]}).reason,'territory');
 const ok=eqCheck(s,'A','razor-wire',6,6,0,{terrain:[]});assert.equal(ok.ok,true);assert.equal(ok.poly.length,4);});
