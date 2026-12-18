import test from'node:test';
import assert from'node:assert/strict';
import{createGeo}from'../packages/engine/geo2d.js';
const box=(x0,y0,x1,y1)=>[[x0,y0],[x1,y0],[x1,y1],[x0,y1]];
const wall=(id,h,types=['heavy'])=>({id,types,opaque:false,poly:box(10,5,12,15),h});
const op=(id,x,y)=>({id,owner:'A',pos:{x,y},baseMm:32,move:10,wounds:10,maxWounds:10,removed:false,placed:true});
const state=()=>({operatives:{a:op('a',8,10)}});
const geo=(t,o)=>createGeo(t,{board:{w:30,h:22},...o});
test('without climb option terrain still blocks',()=>{
const v=geo([wall('r',1.5)]).validateMove(state(),'a','reposition',[[14,10]]);
assert.equal(v.ok,false);assert.match(v.reason,/blocked by terrain/);});
test('climbing over low terrain costs horizontal plus vertical distance',()=>{
const v=geo([wall('r',1.5)],{climb:true}).validateMove(state(),'a','reposition',[[14,10]]);
assert.equal(v.ok,true);assert.equal(v.cost,6+2);});
test('climb rounds up once and a drop ignores the first 2 inches',()=>{
const v=geo([wall('r',2.8)],{climb:true}).validateMove(state(),'a','reposition',[[13,10]]);
assert.equal(v.ok,true);assert.equal(v.cost,5+3+1);});
test('a low wall still costs at least 2 to climb',()=>{
const v=geo([wall('r',0.5)],{climb:true}).validateMove(state(),'a','reposition',[[13,10]]);
assert.equal(v.ok,true);assert.equal(v.cost,5+2);});
test('terrain higher than 3 cannot be climbed',()=>{
const v=geo([wall('r',3.5)],{climb:true}).validateMove(state(),'a','reposition',[[14,10]]);
assert.equal(v.ok,false);assert.match(v.reason,/blocked by terrain/);});
test('dash cannot climb',()=>{
const v=geo([wall('r',1.5)],{climb:true}).validateMove(state(),'a','dash',[[14,10]]);
assert.equal(v.ok,false);});
test('cannot finish a move on top of terrain',()=>{
const v=geo([wall('r',1.5)],{climb:true}).validateMove(state(),'a','reposition',[[11,10]]);
assert.equal(v.ok,false);assert.match(v.reason,/cannot finish on terrain/);});
test('walking along the wall without climbing is still blocked',()=>{
const s=state();s.operatives.a.pos={x:9.3,y:3};
const v=geo([wall('r',1.5)],{climb:true}).validateMove(s,'a','reposition',[[9.3,16]]);
assert.equal(v.ok,false);});
test('wall terrain is never climbable',()=>{
const v=geo([wall('r',1.5,['heavy','wall'])],{climb:true}).validateMove(state(),'a','reposition',[[14,10]]);
assert.equal(v.ok,false);});
