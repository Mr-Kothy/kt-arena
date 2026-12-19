import test from 'node:test';import assert from 'node:assert/strict';
import BC from '../content/kt3/teams/battleclade.js';
import{validateRoster,autoRoster,buildOperatives,optionsOf}from'../packages/engine/pregame.js';
test('Battleclade: the automatic roster is valid (2 leaders + 8 picks, meltagun once, igniter at most three times)',()=>{const r=autoRoster(BC);assert.equal(r.length,10);assert.deepEqual(validateRoster(BC,r),[]);});
test('Battleclade: limits on meltagun and incendine igniter, one of each other servitor, eight picks',()=>{
 const base=[{type:'technoarcheologist'},{type:'servitor-underseer'}];
 const cs=(o,n)=>Array.from({length:n},()=>({type:'combat',option:o}));
 assert.ok(validateRoster(BC,[...base,...cs(1,2),...cs(0,2),{type:'gun',option:0},{type:'technomedic'},{type:'breacher'}]).some(p=>p.kind==='limit'&&p.id==='meltagun'));
 assert.ok(validateRoster(BC,[...base,...cs(0,4),{type:'gun',option:0},{type:'technomedic'},{type:'breacher'},{type:'auto-proxy'}]).some(p=>p.kind==='limit'&&p.id==='igniter'));
 assert.ok(validateRoster(BC,[...base,...cs(2,5),{type:'gun',option:0},{type:'gun',option:1},{type:'technomedic'}]).some(p=>p.kind==='tooMany'&&p.type==='gun'));
 assert.ok(validateRoster(BC,[...base,...cs(2,7)]).some(p=>p.kind==='pickCount'));
 assert.deepEqual(validateRoster(BC,[...base,...cs(2,8)]),[],'eight combat servitors are fine');});
test('Battleclade: options keep the chosen weapons and the datacard stats',()=>{
 const ops=buildOperatives(BC,[{type:'combat',option:1},{type:'gun',option:1},{type:'technoarcheologist'}],'A');
 assert.deepEqual(ops[0].weapons.map(w=>w.name),['Meltagun','Servo-claw']);assert.deepEqual(ops[1].weapons.map(w=>w.name),['Heavy bolter (focused)','Heavy bolter (sweeping)','Augmetic claw']);
 assert.equal(ops[1].name,'Gun Servitor');assert.equal(ops[1].wounds,11);assert.equal(ops[1].baseMm,32);assert.equal(ops[2].apl,3);assert.equal(ops[2].save,3);
 assert.equal(optionsOf(BC,'combat').length,3);});
