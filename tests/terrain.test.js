import test from'node:test';import assert from'node:assert/strict';
import{buildTerrain,validateLayout,placementPolygon,placementOf,createGeo}from'../packages/engine/index.js';
import vk from'../content/kt3/killzones/volkus.js';
const starts=[...Array.from({length:5},(_,i)=>({x:3+(i%2)*1.5,y:3.5+i*3.4,r:1})),...Array.from({length:5},(_,i)=>({x:27-(i%2)*1.5,y:3.5+i*3.4,r:1}))];
test('default Volkus layout has all 14 features and is valid',()=>{assert.equal(vk.layout.length,14);assert.equal(new Set(vk.layout.map(l=>l.id)).size,14);assert.deepEqual(validateLayout(vk,vk.layout,{w:30,h:22},starts),[]);});
test('polygon matches footprint and rotation swaps sides',()=>{const f=vk.features[0],p=placementOf(f,{x:10,y:10,rot:0}),a=placementPolygon(p),w=a[1][0]-a[0][0],h=a[2][1]-a[1][1];
assert.ok(Math.abs(w-19/2.54)<1e-9&&Math.abs(h-14/2.54)<1e-9);const b=placementPolygon({...p,rot:90}),w2=Math.max(...b.map(q=>q[0]))-Math.min(...b.map(q=>q[0]));assert.ok(Math.abs(w2-14/2.54)<1e-9);});
test('validation finds overlaps, outside pieces and blocked starts',()=>{const l=structuredClone(vk.layout);l[1].x=l[0].x;l[1].y=l[0].y;l[2].x=-5;l[3].x=3;l[3].y=3.5;const r=validateLayout(vk,l,{w:30,h:22},starts);
assert.ok(r.some(x=>x.kind==='overlap'));assert.ok(r.some(x=>x.kind==='outside'&&x.id==='large-ruin-1'));assert.ok(r.some(x=>x.kind==='blocks-start'));});
test('terrain objects carry rules, heights and work with the geometry',()=>{const t=buildTerrain(vk,vk.layout);assert.equal(t.length,14);const sh=t.find(x=>x.id==='stronghold-a'),lr=t.find(x=>x.id==='light-rubble-1');
assert.deepEqual([sh.types,sh.opaque],[['heavy'],true]);assert.deepEqual([lr.types,lr.opaque],[['light'],false]);assert.ok(Math.abs(sh.h-15/2.54)<1e-9);
const geo=createGeo(t,{board:{w:30,h:22}}),s={operatives:{A:{id:'A',owner:'A',pos:{x:2,y:6.5},baseMm:32,wounds:5,maxWounds:5},B:{id:'B',owner:'B',pos:{x:17,y:6.5},baseMm:32,wounds:5,maxWounds:5}}};
assert.equal(geo.visible(s.operatives.A,s.operatives.B),false);const v=geo.validateMove(s,'A','reposition',[[7,6.5]]);assert.equal(v.ok,false);assert.match(v.reason,/terrain/);});
test('fire steps are Vantage, Insignificant and Exposed and do not block movement or sight',()=>{const t=buildTerrain(vk,[{id:'fire-step-1',x:10,y:10,rot:0}]),f=t[0];assert.deepEqual(f.types,['vantage','insignificant','exposed']);assert.equal(f.opaque,false);
const xs=f.poly.map(p=>p[0]),geo=createGeo(t,{board:{w:30,h:22}}),s={operatives:{A:{id:'A',owner:'A',pos:{x:Math.min(...xs)-0.9,y:10},baseMm:32,wounds:5,maxWounds:5,move:6}}};
const v=geo.validateMove(s,'A','reposition',[[Math.max(...xs)+0.5,10]]);assert.equal(v.ok,true,v.reason);});

test('official Volkus maps have 14 unique pieces on the board and 3 markers',()=>{assert.equal(vk.maps.length,3);for(const m of vk.maps){assert.equal(new Set(m.layout.map(l=>l.id)).size,14);assert.ok(m.layout.every(l=>vk.features.some(f=>f.id===l.id)&&l.x>0&&l.x<30&&l.y>0&&l.y<22));assert.deepEqual(m.objectives.map(o=>o.role).sort(),['A','B','centre']);assert.ok(m.objectives.every(o=>o.x>0&&o.x<30&&o.y>0&&o.y<22));}});
