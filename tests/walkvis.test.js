import test from 'node:test';import assert from 'node:assert/strict';
import{walkPlacements}from'../packages/engine/walkgeo.js';
import{createVis,unrle}from'../packages/engine/walkvis.js';
import{createWalkGeo}from'../packages/engine/walkworld.js';
const rle=(bits)=>{const o=[];let i=0;while(i<bits.length){if(bits[i]===0){let j=i;while(j<bits.length&&bits[j]===0)j++;o.push(0);let n=j-i;do{let b=n&127;n=Math.floor(n/128);o.push(n?b|128:b);}while(n);i=j;}else o.push(bits[i++]);}return Buffer.from(o).toString('base64');};
const cs=0.1,N=100,NY=40,wall=(h)=>{const bits=new Uint8Array(Math.ceil(N*NY*N/8));for(let iy=0;iy<h/cs;iy++)for(let iz=0;iz<N;iz++)for(let ix=49;ix<51;ix++){const k=(iy*N+iz)*N+ix;bits[k>>3]|=1<<(k&7);}return bits;};
const VIS=(h,bar)=>({cellIn:cs,pieces:{w:{nx:N,ny:NY,nz:N,solid:rle(wall(h)),...(bar?{bar:rle(bar)}:{})}}});
const cl=10*2.54,WALK={cellCm:0.2032,pieces:{w:{footprintCm:[cl,cl],heightCm:10,nx:50,nz:50,levels:[{yCm:0,cells:Buffer.from(new Uint8Array(2500).fill(254)).toString('base64')}],ob:Buffer.from(new Uint8Array(2500)).toString('base64'),links:[]}}};
const L=[{id:'w',x:10,y:8,rot:0}],P=walkPlacements(WALK,L);
test('rle round trip',()=>{const b=wall(1);assert.deepEqual(Array.from(unrle(rle(b),b.length)),Array.from(b));});
test('a segment through the wall is blocked, over a low wall it is not; the same segment outside the piece is free',()=>{
 const A={c:[7,8],r:0.6},B={c:[13,8],r:0.6},v=createVis(VIS(1),P);
 assert.equal(v.blocked([7,8,0.5],[13,8,0.5],A,B),true);assert.equal(v.blocked([7,8,1.3],[13,8,1.3],A,B),false);
 assert.equal(v.blocked([7,2,0.5],[13,2,0.5],A,B),false);assert.equal(v.blocked([7,8,1.3],[13,8,0.4],A,B),true,'goes down into the wall');});
test('operatives: a head above a 1 inch wall sees over it, a 2 inch wall hides the target; 2D polygons would hide both',()=>{
 const poly=[[5,3],[15,3],[15,13],[5,13]],terr=[{id:'w',types:['heavy'],opaque:true,poly,h:2}],mk=(x)=>({id:'o',owner:'A',pos:{x,y:8},baseMm:32,wounds:9,maxWounds:9,move:6}),a=mk(2),b={...mk(18),id:'p',owner:'B'};
 const g2=createWalkGeo(terr,{},WALK,L);assert.equal(g2.visible(a,b),false);
 const g1=createWalkGeo(terr,{},WALK,L,VIS(1));assert.equal(g1.visible(a,b),true);
 const g3=createWalkGeo(terr,{},WALK,L,VIS(2));assert.equal(g3.visible(a,b),false);});
test('Barred cubes: no sight through them unless one base is within 1 inch of them',()=>{
 const bar=wall(1),barBits=new Uint8Array(bar.length);for(let iy=0;iy<12;iy++)for(let iz=40;iz<60;iz++)for(let ix=49;ix<51;ix++){const k=(iy*N+iz)*N+ix;barBits[k>>3]|=1<<(k&7);}
 const sol=new Uint8Array(bar.length),w={cellIn:cs,pieces:{w:{nx:N,ny:NY,nz:N,solid:rle(sol),bar:rle(barBits)}}},v=createVis(w,P);
 const far={c:[4,8],r:0.6},far2={c:[16,8],r:0.6},near={c:[9.2,8],r:0.6};
 assert.equal(v.blocked([4,8,0.5],[16,8,0.5],far,far2),true,'both far: blocked');
 assert.equal(v.blocked([9.2,8,0.5],[16,8,0.5],near,far2),false,'attacker within 1 inch of the window');
 assert.equal(v.blocked([4,8,0.5],[10.8,8,0.5],far,{c:[10.8,8],r:0.6}),false,'target within 1 inch');});
