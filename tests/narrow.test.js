import test from'node:test';
import assert from'node:assert/strict';
import{createGeo}from'../packages/engine/geo2d.js';
const box=(x0,y0,x1,y1)=>[[x0,y0],[x1,y0],[x1,y1],[x0,y1]];
const T=[{id:'a',types:['heavy'],opaque:true,poly:box(10,0,12,9),h:5},{id:'b',types:['heavy'],opaque:true,poly:box(10,10.8,12,22),h:5}];
const op=(baseMm)=>({operatives:{a:{id:'a',owner:'A',pos:{x:7,y:9.9},baseMm,move:10,wounds:10,maxWounds:10,removed:false,placed:true}}});
const geo=o=>createGeo(T,{board:{w:30,h:22},...o});
test('a 50mm base does not fit a 1.8 inch gap by default',()=>{
const v=geo({}).validateMove(op(50),'a','reposition',[[14,9.9]]);assert.equal(v.ok,false);assert.match(v.reason,/blocked by terrain/);});
test('with maxTerrainR a wide base can use the gap',()=>{
const v=geo({maxTerrainR:0.8}).validateMove(op(50),'a','reposition',[[14,9.9]]);assert.equal(v.ok,true);});
test('gaps narrower than the cap still block',()=>{
const T2=[{...T[0]},{...T[1],poly:box(10,10.2,12,22)}];
const v=createGeo(T2,{board:{w:30,h:22},maxTerrainR:0.8}).validateMove(op(50),'a','reposition',[[14,9.55]]);assert.equal(v.ok,false);});
