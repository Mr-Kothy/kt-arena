// Local dev server: node tools/dev.mjs  ->  http://localhost:8080 (rebuilds dist/ when files in client/, packages/ or content/ change)
import http from'node:http';import fs from'node:fs';import path from'node:path';import{spawnSync}from'node:child_process';import{fileURLToPath}from'node:url';
const root=fileURLToPath(new URL('../',import.meta.url)),dist=path.join(root,'dist'),port=+(process.env.PORT||8080);
const build=()=>{const r=spawnSync(process.execPath,['tools/build-demo.mjs'],{cwd:root,encoding:'utf8'});console.log(new Date().toLocaleTimeString(),r.status===0?r.stdout.trim():'BUILD ERROR\n'+r.stderr);};
build();
let timer=null;
for(const d of['client','packages','content']){const dir=path.join(root,d);if(fs.existsSync(dir))fs.watch(dir,{recursive:true},()=>{clearTimeout(timer);timer=setTimeout(build,250);});}
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript','.json':'application/json','.webmanifest':'application/manifest+json','.png':'image/png'};
http.createServer((req,res)=>{let p=decodeURIComponent(req.url.split('?')[0]);if(p==='/'||p==='/index.html')p='/kt-arena-demo-3d.html';
const f=path.normalize(path.join(dist,p));
if(!f.startsWith(dist)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){res.writeHead(404);res.end('not found');return;}
res.writeHead(200,{'content-type':types[path.extname(f)]||'application/octet-stream','cache-control':'no-store'});fs.createReadStream(f).pipe(res);
}).listen(port,()=>console.log('Open http://localhost:'+port));
