
{
const KT_DB_URL='https://kt-arena-default-rtdb.europe-west1.firebasedatabase.app';
const LSU='kt-arena-user',LSD='kt-arena-dburl',LSL='kt-arena-localdb';
let me=null;try{me=JSON.parse(localStorage.getItem(LSU)||'null');}catch(e){}
const dbUrl=()=>(KT_DB_URL||(()=>{try{return localStorage.getItem(LSD)||'';}catch(e){return'';}})()).trim().replace(/\/+$/,'');
const ls=()=>{try{return JSON.parse(localStorage.getItem(LSL)||'{}');}catch(e){return{};}};
async function dbGet(path){const u=dbUrl();if(u){const r=await fetch(u+'/'+path+'.json');if(!r.ok)throw new Error('db '+r.status);return await r.json();}
return path.split('/').reduce((o,k)=>(o&&o[k]!==undefined?o[k]:null),ls());}
async function dbPut(path,val){const u=dbUrl();if(u){const r=await fetch(u+'/'+path+'.json',{method:'PUT',body:JSON.stringify(val)});if(!r.ok)throw new Error('db '+r.status);return;}
const t=ls(),ks=path.split('/');let o=t;for(let i=0;i<ks.length-1;i++){o[ks[i]]=o[ks[i]]||{};o=o[ks[i]];}o[ks[ks.length-1]]=val;localStorage.setItem(LSL,JSON.stringify(t));}
async function hashOf(name,pw){try{const b=new TextEncoder().encode('kt-arena:'+name+':'+pw),d=await crypto.subtle.digest('SHA-256',b);return[...new Uint8Array(d)].map(x=>x.toString(16).padStart(2,'0')).join('');}catch(e){return'p:'+pw;}}
const keyOf=n=>String(n).trim().toLowerCase();
window.__ktDb={url:dbUrl,me:()=>me};
const okName=n=>/^[A-Za-z0-9_-]{3,20}$/.test(String(n).trim());
const blank=()=>({g:0,w:0,l:0,d:0,vf:0,va:0,k:0,byTeam:{},byTac:{},byMode:{}});
async function register(name,pw){if(!okName(name))throw new Error(T2('Jméno: 3 až 20 znaků (písmena, číslice, _ a -).','Name: 3-20 characters (letters, digits, _ and -).'));if(String(pw).length<3)throw new Error(T2('Heslo je moc krátké (min. 3 znaky).','Password too short (min. 3).'));
const k=keyOf(name);if(await dbGet('auth/'+k))throw new Error(T2('Toto jméno už existuje.','This name is taken.'));
const h=await hashOf(k,pw);await dbPut('auth/'+k,h);await dbPut('users/'+k,{name:name.trim(),created:Date.now(),stats:blank(),hist:[]});setMe({name:name.trim(),key:k,hash:h});}
async function login(name,pw){const k=keyOf(name),h=await hashOf(k,pw),real=await dbGet('auth/'+k);if(!real||real!==h)throw new Error(T2('Špatné jméno nebo heslo.','Wrong name or password.'));const u=await dbGet('users/'+k);setMe({name:(u&&u.name)||name.trim(),key:k,hash:h});}
function setMe(v){me=v;try{if(v)localStorage.setItem(LSU,JSON.stringify(v));else localStorage.removeItem(LSU);}catch(e){}paintName();if(accSec.classList.contains('on'))draw();}
async function record(side){const s=S,k=me.key,u=(await dbGet('users/'+k))||{name:me.name,created:Date.now(),stats:blank(),hist:[]};u.stats=Object.assign(blank(),u.stats||{});const st=u.stats;st.byTeam=st.byTeam||{};st.byTac=st.byTac||{};st.byMode=st.byMode||{};
const other=s.order.find(x=>x!==side),M=s.mission;let res;
if(s.joint)res=s.joint.result==='win'?'W':'L';else res=M.winner===side?'W':M.winner?'L':'D';
const vpf=M?M.vp[side]:0,vpa=M?M.vp[other]:0,team=(TEAMS_OF||{})[side]||'?',opp=(TEAMS_OF||{})[other]||'?',tac=s.ao&&s.ao.tac&&s.ao.tac[side]?s.ao.tac[side].id:null;
const mode=s.joint?'joint':s.ao?'ao'+s.ao.pack:'prelim';
st.g++;if(res==='W')st.w++;else if(res==='L')st.l++;else st.d++;st.vf+=vpf;st.va+=vpa;st.k+=M&&M.kills?(M.kills[side]||0):0;
for(const[o,id]of[[st.byTeam,team],[st.byMode,mode],[st.byTac,tac]]){if(!id)continue;const r=o[id]=o[id]||{g:0,w:0};r.g++;if(res==='W')r.w++;}
u.hist=[{t:Date.now(),mode,team,opp,res,vp:[vpf,vpa],tac,crit:M?M.critOp:null},...(u.hist||[])].slice(0,30);
await dbPut('users/'+k,u);}
const css=document.createElement('style');
css.textContent='.acin{display:block;width:100%;max-width:340px;margin:0 0 8px;padding:8px 10px;background:var(--panel2);color:var(--text);border:1px solid var(--line);border-left:3px solid var(--acc);font:15px var(--body)}'
+'.acst{display:grid;grid-template-columns:repeat(auto-fit,minmax(90px,1fr));gap:6px;margin:10px 0}.acst div{background:var(--panel2);border:1px solid var(--line);padding:6px 8px;text-align:center}.acst b{display:block;font-family:var(--hd);font-size:26px;line-height:1}.acst i{font-style:normal;font-family:var(--hd);letter-spacing:.1em;font-size:11px;color:var(--dim);text-transform:uppercase}'
+'.actb{border-collapse:collapse;width:100%;margin:6px 0 12px;font-size:13px}.actb th{font-family:var(--hd);letter-spacing:.1em;text-transform:uppercase;font-size:12px;color:var(--dim);text-align:left;padding:3px 8px;border-bottom:1px solid var(--line)}.actb td{padding:3px 8px;border-bottom:1px solid #23262b}.actb .W{color:var(--ok)}.actb .L{color:var(--bad)}'
+'.acerr{color:var(--bad);margin:6px 0}.acok{color:var(--ok);margin:6px 0}#accName{font-family:var(--mono);font-size:13px;color:var(--acc);cursor:pointer;margin:0 0 6px}'
+'#accRec{position:fixed;left:50%;bottom:14px;transform:translateX(-50%);z-index:55;background:rgba(18,20,23,.97);border:1px solid var(--acc);border-top:4px solid var(--acc);padding:10px 14px;display:none;flex-wrap:wrap;gap:8px;align-items:center;max-width:94vw}#accRec.show{display:flex}#accRec span{font-family:var(--hd);letter-spacing:.05em;text-transform:uppercase}';
document.head.appendChild(css);
const nav=document.getElementById('mnav'),mright=document.getElementById('mright'),mleft=document.getElementById('mleft');
const accSec=document.createElement('div');accSec.className='sec';accSec.setAttribute('data-sec','account');mright.appendChild(accSec);
const accBtn=document.createElement('button');accBtn.id='maccount';accBtn.textContent=T2('Účet a statistiky','Account and stats');
const setBtn=nav.querySelector('button[data-sec=settings]');nav.insertBefore(accBtn,setBtn||null);
accBtn.onclick=()=>{showSec('account');draw();};
const _ss=showSec;showSec=function(id){_ss(id);accSec.classList.toggle('on',id==='account');accBtn.classList.toggle('on',id==='account');};
const nameEl=document.createElement('div');nameEl.id='accName';const ms=mleft.querySelector('.ms');mleft.insertBefore(nameEl,ms?ms.nextSibling:nav);nameEl.onclick=accBtn.onclick;
function paintName(){nameEl.textContent=me?'👤 '+me.name:'👤 '+T2('nepřihlášen','not signed in');}
paintName();
const pct=(w,g)=>g?Math.round(100*w/g)+' %':'–';
const TN=id=>{try{return loc('team.'+id);}catch(e){return id;}};
let msgT='',msgC='';
async function draw(){accSec.innerHTML='';accSec.appendChild(E('h2','',T2('Účet a statistiky','Account and stats')));
const info=E('p','sd',dbUrl()?T2('Účty a statistiky se ukládají do sdílené databáze, takže je uvidíš z každého zařízení. Heslo je uložené jako otisk, ale databáze je veřejná – nepoužívej heslo, které máš jinde.','Accounts and stats are stored in the shared database, so they follow you across devices. The password is stored as a hash, but the database is public - do not reuse a real password.'):T2('Databáze není nastavená: účty a statistiky se ukládají jen v tomto zařízení.','No database configured: accounts and stats are stored on this device only.'));accSec.appendChild(info);
if(!me){const n=E('input','acin');n.placeholder=T2('Uživatelské jméno','Username');n.autocomplete='username';const p=E('input','acin');p.type='password';p.placeholder=T2('Heslo','Password');p.autocomplete='current-password';accSec.appendChild(n);accSec.appendChild(p);
const out=E('div',msgC||'acerr',msgT);const go=async f=>{msgT='';msgC='';out.textContent='…';try{await f(n.value,p.value);}catch(e){msgT=String(e.message||e);msgC='acerr';out.className='acerr';out.textContent=msgT;}};
const row=E('div','row');row.appendChild(btn(T2('Přihlásit','Sign in'),()=>go(login),'pri'));row.appendChild(btn(T2('Registrovat','Register'),()=>go(register)));accSec.appendChild(row);accSec.appendChild(out);
if(!KT_DB_URL){accSec.appendChild(E('div','msec',T2('Adresa databáze (Firebase)','Database URL (Firebase)')));const d=E('input','acin');d.placeholder='https://xxxx-default-rtdb.europe-west1.firebasedatabase.app';try{d.value=localStorage.getItem(LSD)||'';}catch(e){}accSec.appendChild(d);accSec.appendChild(btn(T2('Uložit adresu','Save URL'),()=>{try{localStorage.setItem(LSD,d.value.trim());}catch(e){}draw();},'ghost'));}
return;}
accSec.appendChild(E('p','acok',T2('Přihlášen jako ','Signed in as ')+me.name));
let u=null;try{u=await dbGet('users/'+me.key);}catch(e){accSec.appendChild(E('p','acerr',String(e.message)));}
const st=Object.assign(blank(),(u&&u.stats)||{}),g=E('div','acst');for(const[l,v]of[[T2('Her','Games'),st.g],[T2('Výher','Wins'),st.w],[T2('Proher','Losses'),st.l],[T2('Remíz','Draws'),st.d],[T2('Úspěšnost','Win rate'),pct(st.w,st.g)],[T2('Průměr VP','Avg VP'),st.g?(st.vf/st.g).toFixed(1):'–'],[T2('Vyřazení','Kills'),st.k]]){const c=E('div');c.appendChild(E('b','',String(v)));c.appendChild(E('i','',l));g.appendChild(c);}accSec.appendChild(g);
const tbl=(title,obj,nameFn)=>{const es=Object.entries(obj||{});if(!es.length)return;accSec.appendChild(E('div','msec',title));const t=E('table','actb');t.innerHTML='<tr><th></th><th>'+T2('Her','Games')+'</th><th>'+T2('Výher','Wins')+'</th><th>%</th></tr>';for(const[k,r]of es.sort((a,b)=>b[1].g-a[1].g)){const tr=E('tr');tr.innerHTML='<td></td><td>'+r.g+'</td><td>'+r.w+'</td><td>'+pct(r.w,r.g)+'</td>';tr.children[0].textContent=nameFn(k);t.appendChild(tr);}accSec.appendChild(t);};
const MN={prelim:'Preliminary Ops',joint:'Joint Ops',ao2025:'Approved Ops 2025',ao2026:'Approved Ops 2026'};
tbl(T2('Podle týmu','By team'),st.byTeam,TN);tbl(T2('Podle režimu','By mode'),st.byMode,k=>MN[k]||k);
const TACN=id=>{const t=((window.__ui33&&window.__ui33.TAC)||[]).find(x=>String(x.n).toLowerCase().replace(/[^a-z]+/g,'-').replace(/^-|-$/g,'')===id);return t?t.n:id;};
tbl(T2('Podle tac opu','By tac op'),st.byTac,TACN);
const h=(u&&u.hist)||[];if(h.length){accSec.appendChild(E('div','msec',T2('Poslední hry','Recent games')));const t=E('table','actb');t.innerHTML='<tr><th>'+T2('Datum','Date')+'</th><th>'+T2('Režim','Mode')+'</th><th>'+T2('Tým','Team')+'</th><th>VP</th><th></th></tr>';
for(const x of h.slice(0,10)){const tr=E('tr');tr.innerHTML='<td></td><td></td><td></td><td></td><td class="'+x.res+'"></td>';tr.children[0].textContent=new Date(x.t).toLocaleDateString();tr.children[1].textContent=MN[x.mode]||x.mode;tr.children[2].textContent=TN(x.team)+' vs '+TN(x.opp);tr.children[3].textContent=x.vp[0]+' : '+x.vp[1];tr.children[4].textContent=x.res==='W'?T2('výhra','win'):x.res==='L'?T2('prohra','loss'):T2('remíza','draw');t.appendChild(tr);}accSec.appendChild(t);}
try{const all=await dbGet('users');const rows=Object.values(all||{}).filter(x=>x&&x.stats).map(x=>({n:x.name,s:Object.assign(blank(),x.stats)})).sort((a,b)=>b.s.w-a.s.w||b.s.g-a.s.g).slice(0,10);
if(rows.length>1){accSec.appendChild(E('div','msec',T2('Žebříček','Leaderboard')));const t=E('table','actb');t.innerHTML='<tr><th>#</th><th>'+T2('Hráč','Player')+'</th><th>'+T2('Výher','Wins')+'</th><th>'+T2('Her','Games')+'</th><th>%</th></tr>';rows.forEach((r,i)=>{const tr=E('tr');tr.innerHTML='<td>'+(i+1)+'</td><td></td><td>'+r.s.w+'</td><td>'+r.s.g+'</td><td>'+pct(r.s.w,r.s.g)+'</td>';tr.children[1].textContent=r.n;t.appendChild(tr);});accSec.appendChild(t);}}catch(e){}
const row=E('div','row');row.appendChild(btn(T2('Obnovit','Refresh'),()=>draw(),'ghost'));row.appendChild(btn(T2('Odhlásit','Sign out'),()=>setMe(null)));accSec.appendChild(row);}
const rec=document.createElement('div');rec.id='accRec';document.body.appendChild(rec);
let tok=null,done=null;
function showRec(){if(rec.classList.contains('show'))return;rec.innerHTML='';rec.appendChild(E('span','',T2('Zapsat výsledek do účtu ','Save result to account ')+me.name+'?'));
const sides=S.order.filter(p=>p!=='N'&&(!S.joint||p==='A'));
for(const p of sides){rec.appendChild(btn(T2('Hrál jsem za ','I played ')+p+' ('+teamName(p)+')',async()=>{const t=tok;done=t;rec.classList.remove('show');try{await record(p);toast(T2('Výsledek zapsán do účtu.','Result saved.'));}catch(e){toast(T2('Zápis se nepovedl: ','Save failed: ')+(e.message||e));}},'pri'));}
rec.appendChild(btn(T2('Nezapisovat','Skip'),()=>{done=tok;rec.classList.remove('show');},'ghost'));rec.classList.add('show');}
const _r41=render;render=function(){_r41();try{const live=typeof S!=='undefined'&&S&&(S.mission||S.joint)&&!PG&&mode==='game'&&inGame;
if(live&&S.phase!=='ended'){if(!tok)tok=Date.now();rec.classList.remove('show');}
else if(live&&S.phase==='ended'&&me&&tok&&done!==tok)showRec();else rec.classList.remove('show');}catch(e){}};
window.__acc={register,login,record,dbGet,dbPut,getMe:()=>me};
}
