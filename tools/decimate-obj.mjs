// Usage: node tools/decimate-obj.mjs <dir-with-obj-files> [targetTris=2200] [bigTargetTris=2200]
// Reads Volkus OBJ models, removes duplicates, decimates by vertex clustering and writes client/models-data.js.
// bigTargetTris applies only to the large buildings (source models with more than 8000 triangles: strongholds and large ruins).
// Example for detailed buildings: node tools/decimate-obj.mjs ./obj 2200 9000
import fs from'node:fs';import path from'node:path';import crypto from'node:crypto';
const dir=process.argv[2]||'.',target=+(process.argv[3]||2200),bigTarget=+(process.argv[4]||target);
function parse(txt){const V=[],T=[];for(const l of txt.split('\n')){if(l.startsWith('v ')){const p=l.trim().split(/\s+/);V.push([+p[1],+p[2],+p[3]]);}else if(l.startsWith('f ')){const ix=l.trim().split(/\s+/).slice(1).map(t=>{let i=parseInt(t.split('/')[0]);return i>0?i-1:V.length+i;});for(let k=1;k<ix.length-1;k++)T.push([ix[0],ix[k],ix[k+1]]);}}return{V,T};}
function cluster(V,T,cell,mn){const map=new Map(),acc=[],remap=new Array(V.length);
V.forEach((v,i)=>{const key=[0,1,2].map(a=>Math.floor((v[a]-mn[a])/cell)).join(',');let id=map.get(key);if(id===undefined){id=acc.length;map.set(key,id);acc.push([0,0,0,0]);}const a=acc[id];a[0]+=v[0];a[1]+=v[1];a[2]+=v[2];a[3]++;remap[i]=id;});
const nv=acc.map(a=>[a[0]/a[3],a[1]/a[3],a[2]/a[3]]),seen=new Set(),nt=[];
for(const t of T){const m=t.map(i=>remap[i]);if(m[0]===m[1]||m[1]===m[2]||m[0]===m[2])continue;const k=[...m].sort((a,b)=>a-b).join(',');if(seen.has(k))continue;seen.add(k);nt.push(m);}
return{V:nv,T:nt};}
function compact(V,T){const used=new Map(),nv=[];const nt=T.map(t=>t.map(i=>{let j=used.get(i);if(j===undefined){j=nv.length;used.set(i,j);nv.push(V[i]);}return j;}));return{V:nv,T:nt};}
const files=fs.readdirSync(dir).filter(f=>f.toLowerCase().endsWith('.obj')),seen=new Map();
for(const f of files){const buf=fs.readFileSync(path.join(dir,f)),h=crypto.createHash('md5').update(buf).digest('hex');if(!seen.has(h))seen.set(h,{f,txt:buf.toString('utf8')});}
const models=[...seen.values()].map(({f,txt})=>{const{V,T}=parse(txt);const mn=[0,1,2].map(a=>Math.min(...V.map(v=>v[a]))),mx=[0,1,2].map(a=>Math.max(...V.map(v=>v[a])));return{f,V,T,mn,mx,ext:mx.map((m,i)=>m-mn[i])};});
models.sort((a,b)=>b.ext[0]*b.ext[1]*b.ext[2]-a.ext[0]*a.ext[1]*a.ext[2]||(a.f<b.f?-1:1));
const out={};
models.forEach((m,i)=>{const tgt=m.T.length>8000?bigTarget:target;let lo=Math.max(...m.ext)/400,hi=Math.max(...m.ext)/2,best=null;
if(m.T.length<=tgt)best=compact(m.V,m.T);else for(let it=0;it<24;it++){const c=Math.sqrt(lo*hi),r=cluster(m.V,m.T,c,m.mn);if(r.T.length>tgt)lo=c;else{best=r;hi=c;}}
if(!best)best=cluster(m.V,m.T,hi,m.mn);
{const a=[0,1,2].map(k=>Math.min(...best.V.map(p=>p[k]))),b=[0,1,2].map(k=>Math.max(...best.V.map(p=>p[k])));best={T:best.T,V:best.V.map(p=>p.map((x,k)=>b[k]>a[k]?m.mn[k]+(x-a[k])/(b[k]-a[k])*m.ext[k]:x))};}
const cx=(m.mn[0]+m.mx[0])/2,cz=(m.mn[2]+m.mx[2])/2,r3=x=>Math.round(x*1000)/1000;
const v=[];for(const p of best.V)v.push(r3(p[0]-cx),r3(p[1]-m.mn[1]),r3(p[2]-cz));
out['M'+(i+1)]={src:m.f.slice(-12,-4),ext:m.ext.map(r3),srcTris:m.T.length,v,t:best.T.flat()};
console.log('M'+(i+1),m.f.slice(-12,-4),m.ext.map(r3).join(' x '),m.T.length,'->',best.T.length,'tris');});
fs.writeFileSync(new URL('../client/models-data.js',import.meta.url),'const MODELS='+JSON.stringify(out)+';\n');
console.log('written',Object.keys(out).length);
