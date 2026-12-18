import test from'node:test';import assert from'node:assert/strict';import fs from'node:fs';
import{LOCA,LANGS,loc,setLang,locErr,locWhy,registerLang}from'../client/loca.js';
for(const f of fs.readdirSync(new URL('../client/loca/',import.meta.url)).filter(f=>f.endsWith('.js')).sort((x,y)=>(x.split('.').length-y.split('.').length)||(x<y?-1:1))){const m=await import('../client/loca/'+f);registerLang(f.split('.')[0],m.default);}
test('English pack exists and every pack has a name',()=>{assert.ok(LOCA.en);for(const l of Object.keys(LOCA))assert.ok(LANGS[l],l);});
const keys=l=>Object.keys(LOCA[l]).sort(),ph=s=>(s.match(/\{\w+\}/g)||[]).sort().join();
test('every language has the same keys as English',()=>{for(const l of Object.keys(LANGS)){assert.deepEqual(keys(l),keys('en'),l);}});
test('placeholders match across languages',()=>{for(const l of Object.keys(LANGS))for(const k of Object.keys(LOCA.en))assert.equal(ph(LOCA[l][k]),ph(LOCA.en[k]),l+':'+k);});
test('every key used in the client code exists',()=>{const src=['demo-ui-1.js','demo-ui-2.js','demo-ui-3.js','demo-ui-4.js','demo-ui-5.js','pathfind.js'].map(f=>fs.readFileSync(new URL('../client/'+f,import.meta.url),'utf8')).join('\n')+fs.readFileSync(new URL('../client/shell.html',import.meta.url),'utf8');
const used=new Set([...src.matchAll(/loc\('([a-zA-Z0-9.\-]+)'[,)]/g)].map(m=>m[1]).concat([...src.matchAll(/data-i18n(?:-html|-title)?="([^"]+)"/g)].map(m=>m[1])));
for(const k of used)assert.ok(LOCA.en[k]!==undefined,'missing key '+k);});
test('translation, fallback and engine error mapping',()=>{setLang('en');assert.equal(loc('btn.newGame'),'New game');setLang('cs');assert.equal(loc('btn.newGame'),'Nová hra');assert.equal(loc('nope.key'),'nope.key');
assert.equal(loc('log.done',{n:'X'}),'X hotovo');assert.equal(locErr('too far: 9 > 6'),'příliš daleko: 9 > 6');assert.equal(locErr('illegal move: blocked by terrain wall'),'blokuje terén wall');assert.equal(locErr('pf.cantGo'),'sem nelze');
setLang('en');assert.equal(locErr('enters control range of B0'),'enters control range of B0');assert.equal(locWhy('kill grade 3'),'kill grade 3');assert.equal(locWhy('more secured'),'more secured');setLang('cs');});
test('dynamic key families exist',()=>{const fam={act:['shoot','fight','secure','loot','transmit','sabotage','reposition','dash','fallBack','charge'],order:['engage','conceal'],team:['A','B','N'],crit:[1,2,3],joint:[1,2,3],map:['ao25-1','ao25-2','ao25-3'],fight:['weapon','strike','block']};
for(const[p,ks]of Object.entries(fam))for(const k of ks)for(const l of Object.keys(LANGS))assert.ok(LOCA[l][p+'.'+k]!==undefined,l+':'+p+'.'+k);});
