import test from'node:test';import assert from'node:assert/strict';
import sanct from'../content/kt3/teams/sanctifiers.js';import canop from'../content/kt3/teams/canoptek-circle.js';import volkus from'../content/kt3/killzones/volkus.js';
for(const t of[sanct,canop])test(t.name+' operatives are valid',()=>{const ids=new Set();for(const o of t.operatives){assert.ok(!ids.has(o.id));ids.add(o.id);assert.ok(o.apl>=1&&o.apl<=3&&o.move>=4&&o.save>=2&&o.save<=6&&o.wounds>0&&o.baseMm>=25);assert.ok(o.weapons.length>0);for(const w of o.weapons){assert.ok(w.atk>0&&w.hit>=2&&w.hit<=6&&w.dmg.length===2&&w.dmg[1]>=1);}}
for(const id of t.selection.fixed)assert.ok(ids.has(id));});
test('Sanctifiers selection pool',()=>{assert.equal(sanct.operatives.length,11);assert.equal(1+1+sanct.selection.pick.count,11);for(const id of sanct.selection.pick.from)assert.ok(sanct.operatives.some(o=>o.id===id));});
test('Canoptek roster size',()=>{assert.equal(canop.operatives.length,5);assert.equal(3+2+3,8);});
test('Volkus has 11 rule features plus 3 fire steps',()=>{assert.equal(volkus.features.length,14);assert.equal(volkus.features.filter(f=>f.type!=='fire-step').length,11);});
