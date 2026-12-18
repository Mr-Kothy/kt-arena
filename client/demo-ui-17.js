
{
const SK='kt-arena-saves-v1',MAXS=10;
const rd=()=>{try{const j=JSON.parse(localStorage.getItem(SK));return Array.isArray(j)?j:[];}catch(e){return[];}};
const wr=a=>{try{localStorage.setItem(SK,JSON.stringify(a));return true;}catch(e){msg=T2('Hru se nepodařilo uložit (málo místa v prohlížeči).','Could not save the game (browser storage is full).');return false;}};
const canSave=()=>inGame&&mode==='game'&&!PG&&!!S&&!!S.operatives&&Object.keys(S.operatives).length>0&&S.phase!=='ended';
function capture(){const c=JSON.parse(JSON.stringify({S,log,TEAMS_OF,gameKind,JM,CURMAP,LAYOUT,OBJ}));c.log=(c.log||[]).slice(-400);return{v:1,build:KT_BUILD,t:Date.now(),data:c};}
function describe(d){const s=d.data.S,tp=s.tp||0,tm=d.data.TEAMS_OF||{};const nm=p=>{try{return loc('team.'+tm[p]);}catch(e){return p;}};return nm('A')+' vs '+nm('B')+' · TP '+tp+'/'+(s.maxTp||'?')+' · '+loc('chip.'+s.phase);}
function restore(d){if(!d||d.v!==1||!d.data||!d.data.S||!d.data.S.operatives)throw new Error('bad save');const c=JSON.parse(JSON.stringify(d.data));
inGame=true;bgSpin=false;selFoe=null;selOp=null;mdrag=null;undoStack=[];pend=null;path=[];PG=null;gameKind=c.gameKind||'pvp';JM=c.JM||1;CURMAP=c.CURMAP||'custom';LAYOUT=c.LAYOUT;OBJ=c.OBJ;mode='game';TEAMS_OF=c.TEAMS_OF;
rebuild();S=c.S;log=c.log||[];anim={};fx=[];geoSig='';syncGeo();msg='';dirty=true;try{npoTurn();}catch(e){}render();}
const stamp=t=>{const d=new Date(t),p=n=>String(n).padStart(2,'0');return p(d.getDate())+'.'+p(d.getMonth()+1)+'. '+p(d.getHours())+':'+p(d.getMinutes());};
function saveSlot(auto){if(!canSave())return false;const a=rd(),d=capture(),entry={id:auto?'auto':'s'+d.t,auto:!!auto,name:describe(d),d};
const i=auto?a.findIndex(x=>x.auto):-1;if(i>=0)a[i]=entry;else a.unshift(entry);const manual=a.filter(x=>!x.auto);while(manual.length>MAXS){const o=manual.pop();a.splice(a.indexOf(o),1);}
a.sort((x,y)=>(y.auto?1:0)-(x.auto?1:0)||y.d.t-x.d.t);return wr(a);}
let t17=null;const _dA=doApply;doApply=function(a,k){const r=_dA(a,k);clearTimeout(t17);t17=setTimeout(()=>{try{if(canSave())saveSlot(true);}catch(e){}},400);return r;};
const nav=document.getElementById('mnav'),mr=document.getElementById('mright');
const sec=document.createElement('div');sec.className='sec';sec.setAttribute('data-sec','saves');mr.appendChild(sec);
const nb=document.createElement('button');nb.setAttribute('data-sec','saves');nb.textContent=T2('Uložené hry','Saved games');const ref=nav.querySelector('button[data-sec=settings]');if(ref)nav.insertBefore(nb,ref);else nav.appendChild(nb);
secs.push(sec);navBtns.push(nb);nb.onclick=()=>showSec('saves');
function dl(name,text){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type:'application/json'}));a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove();},500);}
function renderSaves(){sec.innerHTML='';sec.appendChild(E('h2','',T2('Uložené hry','Saved games')));
sec.appendChild(E('p','sd',T2('Hra se po každé akci automaticky ukládá do slotu Autosave. Ruční sloty a soubory slouží k zálohám a k přenosu mezi prohlížeči.','The game autosaves after every action. Manual slots and files are for backups and moving between browsers.')));
const top=E('div','mg');
const b1=btn(T2('Uložit hru do nového slotu','Save the game to a new slot'),()=>{if(saveSlot(false))msg=T2('Hra uložena.','Game saved.');renderSaves();toast(msg||'');},'pri');if(!canSave()){b1.disabled=true;b1.style.opacity=.4;}top.appendChild(b1);
const b2=btn(T2('Exportovat hru do souboru','Export the game to a file'),()=>{dl('kt-arena-save-'+Date.now()+'.json',JSON.stringify(capture()));});if(!canSave()){b2.disabled=true;b2.style.opacity=.4;}top.appendChild(b2);
const fi=document.createElement('input');fi.type='file';fi.accept='.json,application/json';fi.style.display='none';
fi.onchange=()=>{const f=fi.files&&fi.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{try{const d=JSON.parse(r.result);restore(d);closeMenu();}catch(e){msg=T2('Soubor se nepodařilo načíst.','Could not load the file.');toast(msg);}};r.readAsText(f);fi.value='';};
top.appendChild(fi);top.appendChild(btn(T2('Načíst hru ze souboru','Load a game from a file'),()=>fi.click()));sec.appendChild(top);
const a=rd();if(!a.length)sec.appendChild(E('p','sd',T2('Zatím žádná uložená hra.','No saved games yet.')));
for(const e of a){const row=E('div','card');row.style.margin='8px 0';const ch=E('div','ch');ch.appendChild(E('span','nm',(e.auto?'Autosave':T2('Slot','Slot'))+' · '+stamp(e.d.t)));ch.appendChild(E('span','id','build 0.'+(e.d.build||'?')));row.appendChild(ch);
const m=E('div','meta',e.name);row.appendChild(m);const bb=E('div','row');bb.style.padding='0 12px 10px';
const lb=btn(T2('Načíst','Load'),()=>{try{restore(e.d);closeMenu();}catch(x){msg=T2('Uložená hra je poškozená.','The saved game is damaged.');toast(msg);}},'pri');bb.appendChild(lb);
bb.appendChild(btn(T2('Smazat','Delete'),()=>{wr(rd().filter(x=>x.id!==e.id));renderSaves();},'ghost'));row.appendChild(bb);sec.appendChild(row);}}
const _s17=showSec;showSec=function(id){_s17(id);if(id==='saves')renderSaves();};
window.__ui17={capture,restore,saveSlot,rd,canSave,describe};
}
