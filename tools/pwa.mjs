import fs from'node:fs';
import zlib from'node:zlib';
const crcT=(()=>{const t=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xedb88320^(c>>>1):c>>>1;t[n]=c>>>0;}return t;})();
const crc=b=>{let c=0xffffffff;for(const x of b)c=crcT[(c^x)&255]^(c>>>8);return(c^0xffffffff)>>>0;};
const chunk=(type,data)=>{const t=Buffer.from(type),len=Buffer.alloc(4),cr=Buffer.alloc(4);len.writeUInt32BE(data.length);cr.writeUInt32BE(crc(Buffer.concat([t,data])));return Buffer.concat([len,t,data,cr]);};
const png=(w,h,rgba)=>{const raw=Buffer.alloc((w*4+1)*h);for(let y=0;y<h;y++){raw[y*(w*4+1)]=0;rgba.copy(raw,y*(w*4+1)+1,y*w*4,(y+1)*w*4);}
const ih=Buffer.alloc(13);ih.writeUInt32BE(w,0);ih.writeUInt32BE(h,4);ih[8]=8;ih[9]=6;
return Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',ih),chunk('IDAT',zlib.deflateSync(raw,{level:9})),chunk('IEND',Buffer.alloc(0))]);};
const BG=[12,13,15],AC=[244,125,68];
function emblem(u,v){const x=u-0.5,y=v-0.5,r=Math.hypot(x,y);
if(Math.abs(r-0.30)<0.035)return AC;
if(r<0.075)return AC;
const ax=Math.abs(x),ay=Math.abs(y);
if(((ax<0.028&&ay>0.19&&ay<0.42)||(ay<0.028&&ax>0.19&&ax<0.42))&&r>0.2)return AC;
if(r>0.30&&r<0.335)return[0,0,0];
return null;}
function icon(size,pad){const a=Buffer.alloc(size*size*4),ss=3;for(let y=0;y<size;y++)for(let x=0;x<size;x++){let R=0,G=0,B=0;for(let j=0;j<ss;j++)for(let i=0;i<ss;i++){const u=(x+(i+.5)/ss)/size,v=(y+(j+.5)/ss)/size;const c=emblem(0.5+(u-0.5)/pad,0.5+(v-0.5)/pad)||BG;R+=c[0];G+=c[1];B+=c[2];}
const o=(y*size+x)*4;a[o]=R/ss/ss;a[o+1]=G/ss/ss;a[o+2]=B/ss/ss;a[o+3]=255;}return png(size,size,a);}
export function buildPwa(dir,build){
fs.mkdirSync(dir,{recursive:true});
fs.writeFileSync(dir+'/icon-192.png',icon(192,1));fs.writeFileSync(dir+'/icon-512.png',icon(512,1));
fs.writeFileSync(dir+'/icon-maskable-512.png',icon(512,0.85));fs.writeFileSync(dir+'/apple-touch-icon.png',icon(180,0.9));
fs.writeFileSync(dir+'/manifest.webmanifest',JSON.stringify({name:'Kill Team Arena',short_name:'KT Arena',description:'Kill Team 3rd edition tech demo',start_url:'./',scope:'./',display:'standalone',orientation:'landscape',background_color:'#0c0d0f',theme_color:'#0c0d0f',icons:[{src:'icon-192.png',sizes:'192x192',type:'image/png'},{src:'icon-512.png',sizes:'512x512',type:'image/png'},{src:'icon-maskable-512.png',sizes:'512x512',type:'image/png',purpose:'maskable'}]},null,1));
fs.writeFileSync(dir+'/sw.js',`const V='kt-arena-${build}';
self.addEventListener('install',e=>{self.skipWaiting();});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;e.respondWith(fetch(r).then(res=>{const cp=res.clone();caches.open(V).then(c=>c.put(r,cp)).catch(()=>{});return res;}).catch(()=>caches.match(r).then(m=>m||caches.match('./'))));});
`);}
