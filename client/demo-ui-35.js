
// APPROVED OPS (PvP): initiative with cards, secret tac op, primary op, scoring caps. Build 159: the PRIMARY OP is no longer chosen in the secret screen before the deployment; by the rules (Approved Ops, step 4) it is a REQUIRED STRATEGIC GAMBIT of the first turning point, so it is chosen in demo-ui-101 (hot seat: the player confirms who is at the device first).
{
const AO=window.__AO={on:false,pack:2025};
const IMPL={'rout':{cap:2},'dominate':{cap:3},'martyrs':{cap:2},'secure-perimeter':{cap:2}};
const slug=n=>String(n).toLowerCase().replace(/[^a-z]+/g,'-').replace(/^-|-$/g,'');
const nrm=s=>String(s).toLowerCase().replace(/&/g,'and').replace(/\s+/g,' ').trim();
const OPN={crit:'Crit op',kill:'Kill op',tac:'Tac op'};
const oppo=(s,p)=>s.order.find(x=>x!==p);
const rad=o=>o.baseMm/2/25.4;
const alive=(s,p)=>Object.values(s.operatives).filter(o=>o.owner===p&&!o.removed&&o.placed!==false);
const side=(s,p)=>{const as=(s.deploy&&s.deploy.assign)||{};return as[p]||(p===s.order[0]?'left':'right');};
const inTerr=(s,o,sd)=>sd==='left'?o.pos.x+rad(o)<=15:o.pos.x-rad(o)>=15;
const rectDist=(r,x,y)=>Math.hypot(Math.max(r.x0-x,0,x-r.x1),Math.max(r.y0-y,0,y-r.y1));
function tacList(s,p){const T=(window.__ui33&&window.__ui33.TAC)||[],team=TEAMDEFS[(s.teams||{})[p]];if(!team)return[];const ar=(team.archetypes||[]).map(nrm);
return T.filter(t=>t.pack===s.ao.pack&&ar.includes(nrm(t.arch))).map(t=>({id:slug(t.n),n:t.n,arch:t.arch,s:t.s,ok:!!IMPL[slug(t.n)]}));}
function aoInit(s,pack){s.ao={pack,tac:{},primary:{},hand:Object.fromEntries(s.order.map(p=>[p,[]])),pick:{step:s.order[0],pass:false}};
const non=s.order.find(p=>p!==s.initiative);if(non)s.ao.hand[non].push({id:'reroll'});if(s.mission)s.mission.opVp={};}
const clsOf=w=>/^(kill grade|higher kill grade)/.test(w)?'kill':/^(secure|more secured|loot|transmission|more transmitting)$/.test(w)?'crit':/^tac:/.test(w)?'tac':null;
const _addVp=addVp;addVp=function(s,ev,p,n,why){const a=s.ao;if(!a||!s.mission)return _addVp(s,ev,p,n,why);const c=clsOf(String(why));if(!c)return _addVp(s,ev,p,n,why);
const m=s.mission;m.opVp=m.opVp||{};const ov=m.opVp[p]=m.opVp[p]||{crit:0,kill:0,tac:0};const k=Math.min(n,6-ov[c]);if(k<=0)return;ov[c]+=k;return _addVp(s,ev,p,k,why);};
function reveal(s,ev,p){const t=s.ao.tac[p];if(t&&!t.revealed){t.revealed=true;ev.push({t:'aoReveal',player:p,op:t.id});}}
function tacPts(s,ev,p,n,cap){const t=s.ao.tac[p];t.tpPts=t.tpPts||0;const k=Math.min(n,cap-t.tpPts);if(k<=0)return 0;t.tpPts+=k;reveal(s,ev,p);addVp(s,ev,p,k,'tac:'+t.id);return k;}
function killerOf(s,v){const f=s.fight;if(f&&f.attackerId&&f.defenderId){const id=v.id===f.attackerId?f.defenderId:v.id===f.defenderId?f.attackerId:null;const k=id&&s.operatives[id];if(k&&k.owner!==v.owner)return k;}
const c=s.current&&s.operatives[s.current];return c&&c.owner!==v.owner&&!c.removed?c:null;}
function aoKill(s,ev,v){const k=killerOf(s,v),g=GEO||defaultGeo,m=s.mission;
for(const p of s.order){const t=s.ao.tac[p];if(!t)continue;
if(t.id==='rout'&&k&&k.owner===p){const z=s.deploy.zones[side(s,oppo(s,p))];if(z&&rectDist(z,k.pos.x,k.pos.y)-rad(k)<=6)tacPts(s,ev,p,v.maxWounds>=12?2:1,2);}
else if(t.id==='dominate'&&k&&k.owner===p){k.dom=(k.dom||0)+(v.maxWounds>=13?2:1);reveal(s,ev,p);}
else if(t.id==='martyrs'&&v.owner===p&&!v.martyred){for(const mk of m.markers){if(g.contests(s,v.id,mk)){v.martyred=true;m.martyr=m.martyr||{};m.martyr[mk.id]=m.martyr[mk.id]||{};m.martyr[mk.id][p]=(m.martyr[mk.id][p]||0)+1;reveal(s,ev,p);break;}}}}}
const _oi=onIncapacitated;onIncapacitated=function(s,ev,o){_oi(s,ev,o);if(s.ao&&s.mission&&s.ao.tac){try{aoKill(s,ev,o);}catch(e){s.ao.err=String(e&&e.message);}}};
const _ms=missionStartTp;missionStartTp=function(s){_ms(s);if(s.ao&&s.ao.tac)for(const p of s.order)if(s.ao.tac[p])s.ao.tac[p].tpPts=0;};
function aoTpEnd(s,ev,geo){const m=s.mission;for(const p of s.order){const t=s.ao.tac[p];if(!t)continue;const q=oppo(s,p);
if(t.id==='dominate'&&(s.tp===3||s.tp===4)){for(const o of alive(s,p)){while(o.dom>0&&(t.tpPts||0)<3){o.dom--;tacPts(s,ev,p,1,3);}}}
if(t.id==='martyrs'&&s.tp>1&&m.martyr){const list=[];for(const mk of m.markers){const n=(m.martyr[mk.id]||{})[p]||0;if(!n)continue;if(!alive(s,p).some(o=>geo.contests(s,o.id,mk)))continue;const v=markerControl(s,geo,mk)===p?2:1;for(let i=0;i<n;i++)list.push({mk:mk.id,v});}
list.sort((a,b)=>b.v-a.v);for(const x of list){if((t.tpPts||0)+x.v<=2){m.martyr[x.mk][p]--;tacPts(s,ev,p,x.v,2);}}}
if(t.id==='secure-perimeter'&&s.tp>1){const sd=side(s,p);if(!alive(s,q).some(o=>inTerr(s,o,sd)))tacPts(s,ev,p,1,2);
const near=pp=>alive(s,pp).filter(o=>Math.abs(o.pos.x-15)-rad(o)<=1).reduce((a,o)=>a+o.apl,0);if(near(p)>near(q))tacPts(s,ev,p,1,2);}}}
function aoFinal(s,ev){const m=s.mission;for(const p of s.order){const pr=s.ao.primary[p];if(!pr)continue;const ov=(m.opVp&&m.opVp[p])||{crit:0,kill:0,tac:0};const b=Math.ceil((ov[pr]||0)/2);m.vp[p]+=b;ev.push({t:'aoPrimary',player:p,op:pr,bonus:b,total:m.vp[p]});}
for(const t of Object.values(s.ao.tac))if(t)t.revealed=true;
const top=Math.max(...s.order.map(p=>m.vp[p])),w=s.order.filter(p=>m.vp[p]===top);m.winner=w.length===1?w[0]:null;ev.push({t:'missionResult',vp:{...m.vp},winner:m.winner});}
const _met=missionEndTp;missionEndTp=function(s,ev,geo){if(s.ao&&s.mission&&s.ao.tac){try{aoTpEnd(s,ev,geo||GEO||defaultGeo);}catch(e){s.ao.err=String(e&&e.message);}}_met(s,ev,geo);if(s.ao&&s.mission&&s.tp>=s.maxTp){try{aoFinal(s,ev);}catch(e){s.ao.err=String(e&&e.message);}}};
function aoDecide(s,ev){const I=s.ao.ini,[a,b]=s.order;let w;if(I.res[a]===I.res[b])w=I.holder===a?b:a;else w=I.res[a]>I.res[b]?a:b;I.winner=w;I.stage='choose';ev.push({t:'aoWinner',player:w,res:{...I.res}});}
function aoPass(s,ev,p,auto){const I=s.ao.ini;I.passes++;if(!auto)ev.push({t:'aoPass',player:p});if(I.passes>=2)aoDecide(s,ev);else I.turn=oppo(s,p);}
function aoAuto(s,ev){const I=s.ao.ini;let g=0;while(I&&I.stage==='cards'&&g++<6&&!s.ao.hand[I.turn].length)aoPass(s,ev,I.turn,true);}
function aoFinish(s,ev,holder){const I=s.ao.ini,los=oppo(s,I.winner);s.initiative=holder;
if(s.tp<4){s.ao.hand[los].push({id:String(s.tp)});ev.push({t:'aoGain',player:los,card:String(s.tp)});}
delete s.ao.ini;
for(const p of s.order)s.cp[p]+=(s.tp>1&&p!==s.initiative)?2:1;
plInitState(s);for(const o of Object.values(s.operatives))o.sermonAct=false;plRefresh(s);eqBeginTp(s,ev);
for(const o of Object.values(s.operatives)){if(!o.removed){o.ready=true;}o.counteracted=false;o.spent=0;o.done=[];o.aplPen=0;}
s.phase='strategy';s.turn=s.initiative;s.passes=0;s.current=null;s.mode=null;ev.push({t:'turningPoint',tp:s.tp,initiative:s.initiative,cp:{...s.cp}});
if(s.tp===2)for(const p of s.order){const t=s.ao.tac[p];if(t&&t.id==='secure-perimeter')reveal(s,ev,p);}}
const _bt=beginTp;beginTp=function(s,ev){if(!s.ao||s.joint)return _bt(s,ev);
s.tp++;if(s.mission)missionStartTp(s);s.rollFirst=false;const rng=createRng(s.rng),r={};for(const p of s.order)r[p]=rng.d6();s.rng=rng.state;
const [a,b]=s.order,holder=s.initiative,loser=r[a]===r[b]?holder:(r[a]<r[b]?a:b);
s.ao.ini={tp:s.tp,base:{...r},res:{...r},passes:0,turn:loser,stage:'cards',holder,winner:null};
s.phase='strategy';s.turn=loser;s.passes=0;s.current=null;s.mode=null;ev.push({t:'aoRoll',tp:s.tp,roll:{...r}});aoAuto(s,ev);};
const _la=legalActions;legalActions=function(s,geo){if(s&&s.ao&&s.ao.ini&&s.phase!=='ended'){const I=s.ao.ini,out=[];
if(I.stage==='cards'){const p=I.turn,seen={};for(const c of s.ao.hand[p]){if(seen[c.id])continue;seen[c.id]=1;if(c.id==='reroll')out.push({type:'aoCard',player:p,card:'reroll',mod:0});else{const n=+c.id;out.push({type:'aoCard',player:p,card:c.id,mod:n},{type:'aoCard',player:p,card:c.id,mod:-n});}}out.push({type:'aoPass',player:p});}
else if(I.stage==='choose'){for(const h of s.order)out.push({type:'aoChoose',player:I.winner,holder:h});}
return out;}
return _la(s,geo);};
const _aa=applyAction;applyAction=function(state,action,geo){if(action&&typeof action.type==='string'&&action.type.indexOf('ao')===0){
const ok=legalActions(state,geo).some(a=>a.type===action.type&&a.player===action.player&&a.card===action.card&&a.mod===action.mod&&a.holder===action.holder);if(!ok)throw new Error('illegal action: '+action.type);
const s=structuredClone(state),ev=[],I=s.ao.ini;
if(action.type==='aoCard'){const p=action.player,hand=s.ao.hand[p],i=hand.findIndex(c=>c.id===action.card);hand.splice(i,1);
if(action.card==='reroll'){const rng=createRng(s.rng);I.res[p]=rng.d6();s.rng=rng.state;}else I.res[p]+=action.mod;
ev.push({t:'aoCard',player:p,card:action.card,mod:action.mod,res:I.res[p]});I.passes=0;I.turn=oppo(s,p);aoAuto(s,ev);}
else if(action.type==='aoPass'){aoPass(s,ev,action.player,false);aoAuto(s,ev);}
else if(action.type==='aoChoose')aoFinish(s,ev,action.holder);
return{state:s,events:ev};}
return _aa(state,action,geo);};
const _fmt=fmt;fmt=function(e){const nmOp=id=>{const t=((window.__ui33&&window.__ui33.TAC)||[]).find(x=>slug(x.n)===id);return t?t.n:id;};
switch(e.t){case'aoRoll':return'Iniciativa TP '+e.tp+': hod A '+e.roll.A+' · B '+e.roll.B;
case'aoCard':return'Hráč '+e.player+' hraje '+(e.card==='reroll'?'Re-roll':'kartu '+e.card+' ('+(e.mod>0?'+':'−')+Math.abs(e.mod)+')')+' → výsledek '+e.res;
case'aoPass':return'Hráč '+e.player+' pasuje';
case'aoWinner':return'Roll-off vyhrává hráč '+e.player+' ('+e.res.A+' : '+e.res.B+')';
case'aoGain':return'Hráč '+e.player+' získává initiative kartu '+e.card;
case'aoReveal':return'Hráč '+e.player+' odhaluje tac op: '+nmOp(e.op);
case'aoPrimary':return'Primary op hráče '+e.player+': '+OPN[e.op]+' (+'+e.bonus+' VP, celkem '+e.total+')';}
return _fmt(e);};
const _lw=locWhy;locWhy=function(w){if(String(w).indexOf('tac:')===0){const t=((window.__ui33&&window.__ui33.TAC)||[]).find(x=>slug(x.n)===w.slice(4));return'Tac op: '+(t?t.n:w.slice(4));}return _lw(w);};
const ov=document.createElement('div');ov.id='aoq';document.body.appendChild(ov);
const st=document.createElement('style');st.textContent='#aoq{position:fixed;inset:0;z-index:60;display:none;align-items:center;justify-content:center;background:rgba(0,0,0,.78)}#aoq .oq-box{max-height:90vh;overflow:auto;width:min(720px,94vw);text-align:left}#aoq .aoo{display:block;width:100%;text-align:left;margin:0 0 6px;padding:8px 12px}#aoq .aoo small{display:block;font-family:var(--body);font-size:12px;text-transform:none;letter-spacing:0;color:var(--dim)}#aoq .aoo.on{background:var(--c,var(--acc));color:#0c0d0f}#aoq .aoo.on small{color:#222}#aoq .aoo:disabled{opacity:.4}#aoq .aorow{display:flex;gap:8px;margin-bottom:10px}#aoq .aorow button{flex:1}';document.head.appendChild(st);
let selT=null,lastStep=null;
function aoOverlay(){const a=typeof S!=='undefined'&&S&&S.ao,pk=a&&a.pick;if(!pk||mode!=='game'||PG||!inGame){ov.style.display='none';return;}
const p=pk.step;if(lastStep!==p+pk.pass){lastStep=p+pk.pass;selT=null;}
ov.style.display='flex';ov.innerHTML='';const box=E('div','oq-box');box.style.setProperty('--c',(OWN[p]||{}).c||'#888');ov.appendChild(box);
if(pk.pass){box.appendChild(E('div','oq-h','Hráč '+p));box.appendChild(E('div','oq-s',teamName(p)+' · '+T2('předej zařízení tomuto hráči','hand the device to this player')));const b=btn(T2('Jsem hráč '+p+' – pokračovat','I am player '+p+' – continue'),()=>{pk.pass=false;render();},'pri');b.className+=' oq-b';box.appendChild(b);return;}
box.appendChild(E('div','oq-h',T2('Tajná volba · hráč ','Secret choice · player ')+p));box.appendChild(E('div','oq-s',teamName(p)+' · Approved Ops '+a.pack));
box.appendChild(E('div','oq-q',T2('Tac op','Tac op')));
const ops=tacList(S,p);if(!ops.length)box.appendChild(E('p','hint',T2('Pro tento tým nejsou v balíčku žádné tac opy.','No tac ops for this team in this pack.')));
for(const t of ops){const b=btn(t.n+' · '+t.arch+(t.ok?'':T2(' (zatím neimplementováno)',' (not implemented yet)')),()=>{selT=t.id;aoOverlay();},selT===t.id?'on':'');b.className+=' aoo'+(selT===t.id?' on':'');b.appendChild(E('small','',t.s));b.disabled=!t.ok;box.appendChild(b);}
box.appendChild(E('p','hint',T2('Primary op (crit, kill nebo tac) vyberete později: podle pravidel je to povinný strategický gambit v 1. turning pointu.','The primary op (crit, kill or tac) is chosen later: by the rules it is a required strategic gambit of the first turning point.')));
const ok=btn(T2('Potvrdit a skrýt','Confirm and hide'),()=>{a.tac[p]={id:selT,revealed:false,tpPts:0};const nxt=S.order[S.order.indexOf(p)+1];if(nxt)a.pick={step:nxt,pass:true};else delete a.pick;render();},'pri');ok.disabled=!selT;if(ok.disabled)ok.style.opacity=.4;box.appendChild(ok);}
const _r35=render;render=function(){_r35();try{aoOverlay();}catch(e){}};
function aoIniPanel(add,h,L){const I=S.ao.ini;h(T2('Iniciativa · TP ','Initiative · TP ')+I.tp);
for(const p of S.order){const d=E('div','hint');d.style.color=(OWN[p]||{}).c;d.textContent=p+' ('+teamName(p)+'): '+T2('hod ','roll ')+I.base[p]+(I.res[p]!==I.base[p]?' → '+I.res[p]:'');const hd=(S.ao.hand[p]||[]).map(c=>c.id==='reroll'?'Re-roll':'±'+c.id).join(', ');d.textContent+=' · '+T2('karty: ','cards: ')+(hd||'—');add(d);}
if(I.stage==='cards'){add(E('p','hint',T2('Na řadě je hráč '+I.turn+': zahraj initiative kartu, nebo pasuj. Konec po dvou pasech za sebou.','Player '+I.turn+' to act: play an initiative card or pass. Ends after two consecutive passes.')));
for(const a of L){const t=a.type==='aoPass'?T2('Pasovat','Pass'):a.card==='reroll'?T2('Re-roll (přehodit svůj hod)','Re-roll (re-roll your die)'):T2('Karta ','Card ')+a.card+': '+(a.mod>0?'+':'−')+Math.abs(a.mod);add(btn(t,()=>doApply(a),a.type==='aoPass'?'pri':''));}}
else{add(E('p','hint',T2('Roll-off vyhrává hráč '+I.winner+'. Rozhodne, kdo bude mít iniciativu.','Player '+I.winner+' wins the roll-off and decides who has initiative.')));
for(const a of L)add(btn(a.holder===I.winner?T2('Iniciativu chci já','I take initiative'):T2('Iniciativu dostane soupeř','Opponent gets initiative'),()=>doApply(a),a.holder===I.winner?'pri':''));}}
const _gp=gambitPanel;gambitPanel=function(add,h,L){if(S.ao&&S.ao.ini){aoIniPanel(add,h,L);return;}_gp(add,h,L);};
const _lg=launchGame;launchGame=function(){_lg();try{if(AO.on&&S&&S.mission&&!S.joint&&!S.ao){aoInit(S,AO.pack);render();}}catch(e){}};
const _c35=chips;chips=function(){_c35();try{const c=el('chips'),pop=c&&c.querySelector('.cppop');if(!pop||!S||!S.ao||!S.mission)return;
const row=(lab,vals)=>{const rw=E('div','cprow');rw.appendChild(E('div','cplab',lab));const v=E('div','cpval');S.order.forEach((p,i)=>{if(i)v.appendChild(E('i','',' | '));const b=E('b','',vals(p));b.style.color=(OWN[p]||{}).c;v.appendChild(b);});rw.appendChild(v);pop.appendChild(rw);};
row('Crit / Kill / Tac',p=>{const o=(S.mission.opVp||{})[p]||{crit:0,kill:0,tac:0};return o.crit+'/'+o.kill+'/'+o.tac;});
row('Tac op',p=>{const t=S.ao.tac[p];return t?(t.revealed?(((window.__ui33&&window.__ui33.TAC)||[]).find(x=>slug(x.n)===t.id)||{n:t.id}).n:'🔒'):'—';});}catch(e){}};
const hot=document.querySelector('.sec[data-sec=hot] .mg'),kp=document.getElementById('kpvp');
if(hot&&kp){const lab=E('div','msec','Approved Ops');const sel=document.createElement('select');sel.id='aopack';[2025,2026].forEach(y=>{const o=document.createElement('option');o.value=y;o.textContent='Approved Ops '+y;sel.appendChild(o);});
hot.parentNode.insertBefore(lab,hot);hot.parentNode.insertBefore(sel,hot);
const b=document.createElement('button');b.id='kao';b.className='pri';b.dataset.close='1';b.innerHTML='<span>PvP – Approved Ops</span><small>Crit, kill a tajný tac op, primary op, initiative karty</small>';hot.appendChild(b);
b.onclick=()=>{AO.on=true;AO.pack=+sel.value;startKind('pvp');};kp.onclick=()=>{AO.on=false;startKind('pvp');};}
window.__ao={aoInit,tacList,IMPL,slug};
}
