// Feedback button: small corner button, form with category and text, automatic context (build, screen, game state, recent errors) saved to the database.
{
const FK='kt-arena-feedback-local',ERR=[];
const pushErr=m=>{ERR.push(String(m).slice(0,300));if(ERR.length>10)ERR.shift();};
window.addEventListener('error',e=>pushErr((e.message||'error')+' @'+String(e.filename||'').split('/').pop()+':'+e.lineno));
window.addEventListener('unhandledrejection',e=>pushErr('promise: '+(e.reason&&e.reason.message||e.reason)));
const css=document.createElement('style');css.textContent=`
#fbbtn{position:fixed;left:10px;bottom:8px;z-index:30;width:auto;font-size:12px;padding:3px 9px;opacity:.38;transition:opacity .15s}#fbbtn:hover,#fbbtn:focus{opacity:1}
#fbwrap{position:fixed;inset:0;z-index:90;display:flex;align-items:center;justify-content:center;background:rgba(5,6,8,.55)}
#fbbox{width:min(460px,92vw);max-height:90vh;overflow:auto;background:var(--panel);border:1px solid var(--line);border-top:3px solid var(--acc);padding:14px 16px;display:flex;flex-direction:column;gap:10px}
#fbbox h3{margin:0;font-family:var(--hd);text-transform:uppercase;letter-spacing:.07em;font-size:16px;font-weight:600}
#fbbox textarea{width:100%;min-height:110px;box-sizing:border-box;background:var(--bg);color:var(--text);border:1px solid var(--line);padding:8px;font:13px/1.4 var(--sans,system-ui);resize:vertical}
#fbbox label{font-size:13px;color:var(--dim);display:flex;gap:7px;align-items:flex-start;line-height:1.35}#fbbox .fbrow{display:flex;gap:6px;flex-wrap:wrap}#fbbox .fbrow button{width:auto}
@media (max-width:900px),(max-height:520px){#fbbtn{bottom:4px;font-size:11px;padding:2px 7px}}`;document.head.appendChild(css);
const T=(c,e)=>T2(c,e);
function ctx(withState){const o={build:KT_BUILD,t:Date.now(),lang:(typeof LANG!=='undefined'?LANG:(navigator.language||'')),ua:navigator.userAgent,screen:[innerWidth,innerHeight,devicePixelRatio||1],touch:'ontouchstart' in window,standalone:!!(navigator.standalone||(matchMedia&&matchMedia('(display-mode: standalone)').matches)),
mode:typeof mode==='string'?mode:null,textures:typeof TEXON!=='undefined'?TEXON:null,libs:typeof LIB!=='undefined'?Object.fromEntries(Object.entries(LIB).map(([k,v])=>[k,v.state])):null,errors:ERR.slice()};
try{const m=window.__ktDb&&window.__ktDb.me();if(m&&m.name)o.user=m.name;}catch(e){}
try{if(typeof S!=='undefined'&&S&&S.operatives&&Object.keys(S.operatives).length){o.game={kind:gameKind,teams:S.teams||TEAMS_OF||null,tp:S.tp,phase:S.phase,current:S.current||null,active:S.active||S.turn||null,cp:S.cp||null,vp:S.vp||null,mission:S.mission?{critOp:S.mission.critOp}:null,ops:Object.values(S.operatives).length,log:(log||[]).slice(-15).map(x=>JSON.stringify(x).slice(0,200))};}}catch(e){}
return o;}
async function send(kind,text,withState){const info=ctx(),entry={kind,text:text.slice(0,4000),...info},url=window.__ktDb&&window.__ktDb.url();let state=null;
if(withState&&info.game){try{state=JSON.stringify(capture());}catch(e){}}
if(url){try{const r=await fetch(url+'/feedback.json',{method:'POST',body:JSON.stringify(entry)});if(!r.ok)throw new Error('db '+r.status);const id=(await r.json()).name;
if(state&&id){try{await fetch(url+'/feedbackState/'+id+'.json',{method:'PUT',body:JSON.stringify(state)});}catch(e){}}return{ok:true,remote:true,id};}catch(e){entry.sendError=String(e.message||e);}}
try{const a=JSON.parse(localStorage.getItem(FK)||'[]');a.push({...entry,state:state&&state.length<400000?state:null});localStorage.setItem(FK,JSON.stringify(a.slice(-30)));}catch(e){}
return{ok:true,remote:false,entry};}
function open(){if(document.getElementById('fbwrap'))return;const w=E('div','');w.id='fbwrap';const bx=E('div','');bx.id='fbbox';w.appendChild(bx);bx.appendChild(E('h3','',T('Zpětná vazba','Feedback')));
bx.appendChild(E('p','hint',T('Napiš, co nefunguje, co tě štve nebo co by se hodilo. K zprávě se automaticky přidá verze hry, velikost obrazovky a stav hry.','Tell us what is broken, annoying or missing. The game version, screen size and game state are attached automatically.')));
let kind='bug';const row=E('div','fbrow'),bt={};for(const[k,l]of[['bug',T('Chyba','Bug')],['idea',T('Nápad','Idea')],['other',T('Jiné','Other')]]){const b=btn(l,()=>{kind=k;for(const q in bt)bt[q].className=q===k?'ok':'';},k==='bug'?'ok':'');bt[k]=b;row.appendChild(b);}bx.appendChild(row);
const ta=document.createElement('textarea');ta.placeholder=T('Co se stalo? Co jsi čekal?','What happened? What did you expect?');bx.appendChild(ta);
const hasGame=typeof S!=='undefined'&&S&&S.operatives&&Object.keys(S.operatives).length>0&&typeof capture==='function';let ck=null;
if(hasGame){const lb=document.createElement('label');ck=document.createElement('input');ck.type='checkbox';ck.checked=true;ck.style.cssText='width:auto;margin-top:2px';lb.appendChild(ck);lb.appendChild(E('span','',T('Přiložit uložený stav hry (pomůže mi chybu zopakovat)','Attach the saved game state (helps reproduce the problem)')));bx.appendChild(lb);}
const st=E('div','hint','');bx.appendChild(st);const r2=E('div','fbrow');let busy=false;
const close=()=>{w.remove();};
const sb=btn(T('Odeslat','Send'),async()=>{if(busy)return;const t=ta.value.trim();if(t.length<3){st.textContent=T('Napiš aspoň pár slov.','Write at least a few words.');return;}busy=true;sb.disabled=true;st.textContent=T('Odesílám…','Sending…');
const res=await send(kind,t,ck&&ck.checked);busy=false;if(res.remote){st.textContent=T('Díky, odesláno.','Thanks, sent.');setTimeout(close,1200);}
else{st.textContent=T('Databáze není nastavená nebo nejde dosáhnout, zpráva je uložená jen v tomto prohlížeči. Můžeš ji stáhnout a poslat.','No database is set up or it is unreachable; the message is saved in this browser only. You can download it and send it.');
r2.insertBefore(btn(T('Stáhnout zprávu','Download'),()=>{const a=document.createElement('a');a.href='data:application/json;charset=utf-8,'+encodeURIComponent(JSON.stringify(res.entry,null,1));a.download='kt-arena-feedback-'+Date.now()+'.json';a.click();}),r2.firstChild);sb.disabled=false;}},'ok');
r2.appendChild(sb);r2.appendChild(btn(T('Zavřít','Close'),close,'ghost'));bx.appendChild(r2);
w.addEventListener('mousedown',e=>{if(e.target===w)close();});document.body.appendChild(w);ta.focus();}
const fb=document.createElement('button');fb.id='fbbtn';fb.textContent=T('Feedback','Feedback');fb.title=T('Poslat zpětnou vazbu','Send feedback');fb.onclick=open;document.body.appendChild(fb);
window.addEventListener('keydown',e=>{if(e.key==='Escape'){const w=document.getElementById('fbwrap');if(w)w.remove();}});
}
