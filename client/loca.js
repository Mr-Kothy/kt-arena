// Logika lokalizace. Texty jsou v client/loca/<kód>.js (jeden soubor na jazyk), sem se nepíšou.
// Localisation logic. The texts live in client/loca/<code>.js (one file per language), not here.
// Anglický balíček (en.js) je povinný, slouží jako záloha pro chybějící klíče. / en.js is required, it is the fallback.
export const LOCA={},LANGS={};
export function registerLang(code,p){LOCA[code]=Object.assign(LOCA[code]||{},p.texts);if(p.name)LANGS[code]=p.name;}
let LANG='cs';
export const getLang=()=>LANG;
export function setLang(l){if(LOCA[l])LANG=l;try{localStorage.setItem('kt-arena-lang',LANG);}catch(e){}}
export function initLang(){let l=null;try{l=localStorage.getItem('kt-arena-lang');}catch(e){}if(!l||!LOCA[l]){const n=(typeof navigator!=='undefined'&&navigator.language||'en').slice(0,2).toLowerCase();l=LOCA[n]?n:'en';}LANG=l;return LANG;}
export function loc(key,v){let s=(LOCA[LANG]||{})[key];if(s===undefined)s=(LOCA.en||{})[key];if(s===undefined)return key;if(v)s=s.replace(/\{(\w+)\}/g,(m,k)=>v[k]!==undefined?v[k]:m);return s;}
const ERR=[[/^too far: (\d+) > (\d+)/,'err.tooFar',m=>({c:m[1],l:m[2]})],[/^blocked by terrain (.+)/,'err.blockedTerrain',m=>({x:m[1]})],[/^blocked by enemy (.+)/,'err.blockedEnemy',m=>({x:m[1]})],[/^outside killzone/,'err.outside'],[/^partly over the killzone edge/,'err.edge'],[/^overlaps (.+)/,'err.overlaps',m=>({x:m[1]})],[/^enters control range of (.+)/,'err.entersCr',m=>({x:m[1]})],[/^leaves control range of (.+)/,'err.leavesCr',m=>({x:m[1]})],[/^charge must end in control range/,'err.chargeEnd'],[/^cannot finish in control range/,'err.noFinishCr'],[/^path required/,'err.pathRequired'],[/^rally$/,'err.rally'],[/^close$/,'err.close'],[/^range$/,'err.range'],[/^smoke position$/,'err.smoke position'],[/^nodes$/,'err.nodes'],[/^board$/,'err.board'],[/^territory$/,'err.territory'],[/^distance$/,'err.distance'],[/^terrain$/,'err.terrain'],[/^outside drop zone/,'err.outsideZone'],[/^not deploying/,'err.notDeploying']];
export function locErr(msg){if(!msg)return'';msg=String(msg);if(msg.startsWith('pf.'))return loc('err.'+msg.slice(3));
let m=msg.match(/^illegal (?:move|deploy|gambit|item): (.*)$/);if(m)return locErr(m[1]);m=msg.match(/^illegal action: (.*)$/);if(m)return loc('err.illegal');
for(const[re,k,f]of ERR){const x=msg.match(re);if(x)return loc(k,f?f(x):undefined);}return msg;}
export function locWhy(w){const k='why.'+w;if(LOCA.en&&LOCA.en[k]!==undefined)return loc(k);const m=String(w).match(/^kill grade (\d+)/);return m?loc('why.killGrade',{n:m[1]}):w;}
