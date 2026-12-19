import test from 'node:test';import assert from 'node:assert/strict';
import REAL from'../content/kt3/killzones/volkus-walk.js';
import{toPieceCm,fromPieceCm,walkPlacements,standOptions,canStep}from'../packages/engine/walkgeo.js';
const cs=0.2032,n=50,mk=(f)=>Buffer.from(Uint8Array.from({length:n*n},(_,i)=>f(i%n,(i/n)|0))).toString('base64');
const WALK={cellCm:cs,pieces:{blk:{footprintCm:[n*cs,n*cs],heightCm:10,nx:n,nz:n,levels:[
 {yCm:0,cells:mk((x,z)=>x>=15&&x<35&&z>=15&&z<35?255:254)},{yCm:5,cells:mk((x,z)=>x>=15&&x<35&&z>=15&&z<35?100:255)}],links:[{from:0,to:1,dyCm:5}]}}};
const WALK2={cellCm:cs,pieces:{...WALK.pieces,tall:{footprintCm:[40*cs,60*cs],heightCm:10,nx:60,nz:40,levels:WALK.pieces.blk.levels.map(l=>({...l,cells:Buffer.from(new Uint8Array(60*40).fill(254)).toString('base64')})),links:[]}}};
const L=[{id:'blk',x:10,y:8,rot:0},{id:'rubble',x:1,y:1,rot:0}];
test('only pieces with walk data are kept',()=>{assert.equal(walkPlacements(WALK,L).length,1);});
test('transform round trip for several rotations',()=>{for(const r of[0,90,180,270,37]){const pl={...walkPlacements(WALK,L)[0],rot:r};const[X,Z]=toPieceCm(pl,11.3,7.1),[x,y]=fromPieceCm(pl,X,Z);assert.ok(Math.abs(x-11.3)<1e-9&&Math.abs(y-7.1)<1e-9);}});
test('centre of footprint maps to piece centre',()=>{const pl=walkPlacements(WALK,L)[0],[X,Z]=toPieceCm(pl,10,8);assert.ok(Math.abs(X-n*cs/2)<1e-9&&Math.abs(Z-n*cs/2)<1e-9);});
test('rot 90 turns the piece frame: board +y becomes piece +x',()=>{const pl={...walkPlacements(WALK,L)[0],rot:90},[X0]=toPieceCm(pl,10,8),[X1]=toPieceCm(pl,10,9);assert.ok(X1>X0);});
test('inside the solid core: only the first floor, no ground',()=>{const P=walkPlacements(WALK,L),o=standOptions(WALK,P,10,8,32);assert.ok(o.onPiece);assert.deepEqual(o.options.map(q=>q.level),[1]);});
test('far from the piece: table only',()=>{const o=standOptions(WALK,walkPlacements(WALK,L),25,18,32);assert.deepEqual(o,{onPiece:false,options:[{piece:null,level:0,yCm:0}]});});
test('beside the core: ground only; the table steps up to the first floor only through the climb link',()=>{const P=walkPlacements(WALK,L),w=standOptions(WALK,P,10-2.1,8,32);assert.deepEqual(w.options.map(q=>q.level),[0]);const f=standOptions(WALK,P,10,8,32).options[0];assert.ok(canStep(WALK,{piece:null,level:0},f));assert.ok(!canStep(WALK,f,{piece:'blk',level:0}),'no drop link in the test data');assert.ok(!canStep(WALK,{piece:'other',level:1},f));});
test('odd pieces: board +x is piece -z, board +y is piece +x; round trip',()=>{const pl=walkPlacements(WALK2,[{id:'tall',x:5,y:5,rot:0}])[0];assert.ok(pl.odd);const[X0,Z0]=toPieceCm(pl,5,5),[X1,Z1]=toPieceCm(pl,6,5),[X2]=toPieceCm(pl,5,6);assert.ok(Z1<Z0&&Math.abs(X1-X0)<1e-9&&X2>X0);for(const r of[0,90,215]){const q={...pl,rot:r},[X,Z]=toPieceCm(q,6.3,4.1),[x,y]=fromPieceCm(q,X,Z);assert.ok(Math.abs(x-6.3)<1e-9&&Math.abs(y-4.1)<1e-9);}assert.equal(walkPlacements(WALK2,[{id:'blk',x:1,y:1}])[0].odd,false);});
test('real data: stronghold A and large ruin D are turned a quarter, the others are not; every grid matches its footprint',()=>{const odd=new Set(['stronghold-a','large-ruin-2']);for(const[id,p]of Object.entries(REAL.pieces)){const[w,h]=p.footprintCm,o=odd.has(id),gw=p.nx*REAL.cellCm,gh=p.nz*REAL.cellCm;assert.ok(Math.abs(gw-(o?h:w))<1.0&&Math.abs(gh-(o?w:h))<1.0,id);const[pl]=walkPlacements(REAL,[{id,x:0,y:0}]);assert.equal(pl.odd,o,id);}});
