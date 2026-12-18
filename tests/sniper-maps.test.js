import test from'node:test';import assert from'node:assert/strict';
import VOLKUS from'../content/kt3/killzones/volkus.js';import{validateLayout,buildTerrain}from'../packages/engine/index.js';
test('Deadly Sniper maps: pieces lie inside the board and do not overlap',()=>{for(const id of['sniper-1','sniper-3']){const m=VOLKUS.sniperMaps.find(x=>x.id===id);assert.ok(m,id);assert.deepEqual(validateLayout(VOLKUS,m.layout,{w:30,h:22},[]),[],id);assert.equal(buildTerrain(VOLKUS,m.layout).length,m.layout.length);
const b=m.layout.find(p=>p.id==='stronghold-b');assert.ok(Math.hypot(m.sniper.x-b.x,m.sniper.y-b.y)<5,id+' sniper inside stronghold B area');}});
