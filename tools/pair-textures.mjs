// Usage: node tools/pair-textures.mjs "<folder with Models/ and Textures/>" > pairs.json
// Pairs OBJ and textures when no Tabletop Simulator JSON mapping exists: along UV seams (same 3D edge, different UV positions)
// the correct texture has the same colour on both sides, a wrong texture does not.
import fs from 'node:fs';import path from 'node:path';import os from 'node:os';import {execFileSync} from 'node:child_process';
const dir=path.resolve(process.argv[2]),R=2048;const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'kt-pair-'));
function bmp(file){const out=path.join(tmp,path.basename(file)+'.bmp');execFileSync('sips',['-s','format','bmp','-z',String(R),String(R),file,'--out',out],{stdio:'ignore'});const b=fs.readFileSync(out),off=b.readUInt32LE(10),w=b.readInt32LE(18),h=b.readInt32LE(22),bpp=b.readUInt16LE(28)/8,top=h<0,H=Math.abs(h),row=Math.ceil(w*bpp/4)*4,g=new Uint8Array(w*H*3);
 for(let y=0;y<H;y++){const sy=top?y:H-1-y;for(let x=0;x<w;x++){const o=off+y*row+x*bpp,d=(sy*w+x)*3;g[d]=b[o+2];g[d+1]=b[o+1];g[d+2]=b[o];}}fs.unlinkSync(out);return{g,w,h:H};}
function seams(obj){const P=[],UV=[],E=new Map();for(const l of fs.readFileSync(obj,'utf8').split('\n')){if(l.startsWith('v ')){const p=l.split(/\s+/);P.push([+p[1],+p[2],+p[3]]);}else if(l.startsWith('vt ')){const p=l.split(/\s+/);UV.push([+p[1],+p[2]]);}
 else if(l.startsWith('f ')){const ix=l.trim().split(/\s+/).slice(1).map(t=>{const a=t.split('/');const v=parseInt(a[0]),u=parseInt(a[1]);return[v>0?v-1:P.length+v,u>0?u-1:UV.length+u];});
  const pk=i=>P[i].map(x=>Math.round(x*1e4)).join(',');for(let k=0;k<ix.length;k++){const A=ix[k],B=ix[(k+1)%ix.length],ka=pk(A[0]),kb=pk(B[0]);const key=ka<kb?ka+'|'+kb:kb+'|'+ka;const uv=ka<kb?[UV[A[1]],UV[B[1]]]:[UV[B[1]],UV[A[1]]];if(!E.has(key))E.set(key,[]);E.get(key).push(uv);}}}
 const out=[];for(const l of E.values()){if(l.length!==2)continue;const[a,b]=l;const d=Math.hypot(a[0][0]-b[0][0],a[0][1]-b[0][1])+Math.hypot(a[1][0]-b[1][0],a[1][1]-b[1][1]);if(d>1e-4)out.push([a,b]);}
 if(out.length>6000){const s=out.length/6000;return Array.from({length:6000},(_,i)=>out[Math.floor(i*s)]);}return out;}
const objs=[...new Map(fs.readdirSync(path.join(dir,'Models')).filter(f=>f.endsWith('.obj')).map(f=>[fs.statSync(path.join(dir,'Models',f)).size+'',f])).values()];
const texs=fs.readdirSync(path.join(dir,'Textures')).filter(f=>/\.(jpg|png)$/.test(f)&&f!=='deska.jpg');
const SE=objs.map(f=>seams(path.join(dir,'Models',f)));console.error('seam edges:',SE.map(s=>s.length).join(' '));
const cost=objs.map(()=>[]);
texs.forEach((t,j)=>{const{g,w,h}=bmp(path.join(dir,'Textures',t));const px=(u,v)=>{const x=Math.min(w-1,Math.max(0,Math.round(u*(w-1)))),y=Math.min(h-1,Math.max(0,Math.round((1-v)*(h-1)))),i=(y*w+x)*3;return[g[i],g[i+1],g[i+2]];};
 SE.forEach((s,i)=>{let sum=0,n=0;for(const[a,b]of s)for(const f of[.15,.5,.85]){const p=px(a[0][0]+(a[1][0]-a[0][0])*f,a[0][1]+(a[1][1]-a[0][1])*f),q=px(b[0][0]+(b[1][0]-b[0][0])*f,b[0][1]+(b[1][1]-b[0][1])*f);sum+=Math.abs(p[0]-q[0])+Math.abs(p[1]-q[1])+Math.abs(p[2]-q[2]);n++;}cost[i][j]=n?sum/n:999;});console.error('tex',j+1,'/',texs.length);});
const pairs=[],uo=new Set(objs.keys()),ut=new Set(texs.keys()),all=[];cost.forEach((r,i)=>r.forEach((c,j)=>all.push([c,i,j])));all.sort((a,b)=>a[0]-b[0]);
for(const[c,i,j]of all){if(uo.has(i)&&ut.has(j)){uo.delete(i);ut.delete(j);pairs.push({obj:objs[i],tex:texs[j],seamDiff:+c.toFixed(1),nextBest:+Math.min(...cost[i].filter((_,k)=>k!==j)).toFixed(1)});}}
fs.rmSync(tmp,{recursive:true,force:true});console.log(JSON.stringify(pairs,null,1));
