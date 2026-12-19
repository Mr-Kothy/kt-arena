import test from 'node:test';import assert from 'node:assert/strict';
import REAL from'../content/kt3/killzones/volkus-walk.js';
import{canStand,doorAt}from'../packages/engine/walkmask.js';
test('real data: every painted door has a floor in its middle where a 32 mm base fits',()=>{let n=0;
 for(const[id,p]of Object.entries(REAL.pieces))p.levels.forEach((L,k)=>{if(!L.door)return;const d=Uint8Array.from(Buffer.from(L.door,'base64'));let sx=0,sz=0,c=0;d.forEach((v,i)=>{if(v){sx+=i%p.nx;sz+=(i/p.nx)|0;c++;}});n++;
  const X=(sx/c+.5)*REAL.cellCm,Z=(sz/c+.5)*REAL.cellCm;assert.ok(doorAt(REAL,id,k,X,Z),id+': middle of the door is a door cell');assert.ok(canStand(REAL,id,k,X,Z,32),id+': a 32 mm base fits in the door');});
 assert.ok(n>=4,'door data present for the four buildings');});
