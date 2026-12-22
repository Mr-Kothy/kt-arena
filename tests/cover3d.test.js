import test from 'node:test';import assert from 'node:assert/strict';
import{createGeo}from'../packages/engine/geo2d.js';
import{createVis,createCover3}from'../packages/engine/walkvis.js';
// A piece of 60 x 40 x 60 cubes (0.08 in): a floor slab and a wall plane at cube column 30 (board x 10.04). The piece sits at (10,10).
const cs=0.08,nx=60,ny=40,nz=60,bits=new Uint8Array(Math.ceil(nx*ny*nz/8)),set=(ix,iy,iz)=>{const k=(iy*nz+iz)*nx+ix;bits[k>>3]|=1<<(k&7);};
for(let iy=0;iy<=30;iy++)for(let iz=0;iz<nz;iz++)set(30,iy,iz);for(let iz=0;iz<nz;iz++)for(let ix=0;ix<nx;ix++)set(ix,0,iz);
const rle=(u)=>{const o=[];let i=0;while(i<u.length){if(u[i]){o.push(u[i++]);continue;}let n=0;while(i<u.length&&u[i]===0){n++;i++;}o.push(0);let m=n;do{const b=m&127;m=Math.floor(m/128);o.push(m?b|128:b);}while(m);}return Buffer.from(o).toString('base64');};
const vis={cellIn:cs,pieces:{P:{nx,ny,nz,solid:rle(bits)}}},pl={id:'P',x:10,y:10,rot:0,wCm:nx*cs*2.54,hCm:nz*cs*2.54,odd:false},vv=createVis(vis,[pl]);
const poly=[[7.6,7.6],[12.4,7.6],[12.4,12.4],[7.6,12.4]],terr=[{id:'P',types:['heavy'],opaque:true,poly,h:3,v3:true}];
const c3=createCover3(vv,terr,{floorIn:()=>0,heightIn:()=>1.2,eyeOf:()=>null}),g3=createGeo(terr,{cover3:c3}),g2=createGeo(terr,{});
const mk=(id,owner,x,y)=>({id,owner,pos:{x,y},baseMm:32,wounds:8,maxWounds:8,order:'engage'});
test('cross lists the set cubes on a segment and near finds the piece close to a base',()=>{let n=0;vv.cross([8,10,0.3],[12,10,0.3],()=>{n++;return false;});assert.ok(n>0);assert.equal(vv.near('P',[10.8,10],0.63,1),true);assert.equal(vv.near('P',[14.5,10],0.63,0.3),false);});
test('3D cover: a target behind the wall is covered and obscured, a target on the same side is not',()=>{
 const behind={operatives:{a:mk('a','A',8,10),t:mk('t','B',13.5,10)}},same={operatives:{a:mk('a','A',11,10),t:mk('t','B',12.6,10)}};
 const r=g3.cover(behind,'a','t');assert.ok(r.cover);assert.ok(r.both||r.obscured);const q=g3.cover(same,'a','t');assert.equal(q.cover,false);assert.equal(q.obscured,false);});
test('3D cover sees a wall inside the footprint that the 2D polygon test misses',()=>{
 const s={operatives:{a:mk('a','A',8,10),t:mk('t','B',11.5,8.2)}};assert.equal(g2.cover(s,'a','t').cover,false);assert.equal(g3.cover(s,'a','t').cover,true);});
test('Seek (ignore all) switches the 3D cover off',()=>{const s={operatives:{a:mk('a','A',8,10),t:mk('t','B',13.5,10)}};assert.equal(g3.cover(s,'a','t',{ignore:'all'}).cover,false);});
