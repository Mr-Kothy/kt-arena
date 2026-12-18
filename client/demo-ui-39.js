
{
const A=window.__ao;
if(A){
const CRIT={2025:{4:'orb',5:'stake',6:'energy',7:'download',8:'data',9:'reboot'},2026:{4:'align',5:'sacred',6:'key',7:'pulse',8:'unlock',9:'sequence'}};
const NAME={orb:'Orb',stake:'Stake Claim',energy:'Energy Cells',download:'Download',data:'Data',reboot:'Reboot',align:'Align Data-Spirits',sacred:'Sacred Ground',key:'Key Extraction',pulse:'Signal Pulse',unlock:'Unlock Archeotech',sequence:'Sequence Code'};
const oppo=(s,p)=>s.order.find(x=>x!==p);
const alive=(s,p)=>Object.values(s.operatives).filter(o=>o.owner===p&&!o.removed&&o.placed!==false);
const items=s=>{s.ao.items=s.ao.items||[];s.ao.iid=s.ao.iid||0;return s.ao.items;};
const MK=s=>s.mission.markers;
const gg=geo=>geo||GEO||defaultGeo;
const ctl=(s,g,m)=>{try{return markerControl(s,g,m);}catch(e){return null;}};
const mine=(s,g,p)=>MK(s).filter(m=>ctl(s,g,m)===p);
const critName=s=>{const k=s.ao&&s.ao.cm?s.ao.cm.type:null;if(k)return NAME[k];const n=s.mission&&s.mission.critOp;return({1:'Secure',2:'Loot',3:'Transmission'})[n]||String(n);};
function critAdd(s,ev,p,n,why){if(n<=0)return;const m=s.mission;m.opVp=m.opVp||{};const ov=m.opVp[p]=m.opVp[p]||{crit:0,kill:0,tac:0};const k=Math.min(n,6-ov.crit);if(k<=0)return;ov.crit+=k;addVp(s,ev,p,k,'crit:'+why);}
function cmInit(s){const c=s.mission.critOp,tp=CRIT[s.ao.pack]&&CRIT[s.ao.pack][c];if(!tp){s.ao.cm=null;return;}
const cm={type:tp,used:{},claims:{},carry:{},downloaded:{},data:{},comp:{},inert:{},aligned:{},consec:{},activated:{},unlock:{},seq:{},num:{},extracted:{},sigTp:{},inputDone:{}};
for(const p of s.order){cm.used[p]=[];cm.seq[p]=[];}
const cen=MK(s).find(m=>m.role==='centre')||MK(s)[0];if(tp==='orb')cm.orbAt=cen.id;
if(tp==='unlock')for(const m of MK(s))if(m.role==='A'||m.role==='B')cm.unlock[m.role]=m.id;
s.ao.cm=cm;}
function syncCarry(s){const cm=s.ao&&s.ao.cm;if(!cm||!s.mission)return;for(const [id,op] of Object.entries(cm.carry)){const o=s.operatives[op],m=MK(s).find(x=>x.id===id);if(!m)continue;if(!o||o.removed){delete cm.carry[id];continue;}m.x=o.pos.x;m.y=o.pos.y;}
for(const it of items(s))if(it.kind==='key'&&it.carrier){const o=s.operatives[it.carrier];if(!o||o.removed)it.carrier=null;else{it.x=o.pos.x;it.y=o.pos.y;}}}
function chStart(s,ev){const cm=s.ao.cm;if(!cm||s.tp<2)return;const g=gg(),first=s.initiative,q=[],order=[first,oppo(s,first)];
cm.inert=cm.type==='reboot'?{}:cm.inert;
if(cm.type==='align'){cm.aligned={};for(const m of MK(s)){const c=ctl(s,g,m);if(c)cm.aligned[m.id]=c;}}
if(cm.type==='pulse')cm.activated={};
if(cm.type==='stake')for(const p of order){q.push({p,kind:'stakeM'});q.push({p,kind:'stakeC'});}
if(cm.type==='reboot')for(const p of order)q.push({p,kind:'rb',secret:true});
if(cm.type==='sequence'){const own=p=>MK(s).find(m=>m.role===p),cen=MK(s).find(m=>m.role==='centre');cm.usedNums=[];q.push({p:order[0],kind:'seq',mk:own(order[0]).id},{p:order[1],kind:'seq',mk:own(order[1]).id},{p:order[0],kind:'seq',mk:cen.id});}
if(q.length)s.ao.ch={q};else delete s.ao.ch;}
function chOpts(s,e){const cm=s.ao.cm;if(e.kind==='stakeM')return MK(s).filter(m=>!cm.used[e.p].includes(m.id)).map(m=>({id:m.id,l:m.id}));
if(e.kind==='stakeC')return[{id:'control',l:'Tí operativci marker ovládají'},{id:'uncontested',l:'Nepřátelé marker nekontestují'}];
if(e.kind==='rb')return MK(s).map((m,i)=>({id:String(i+1),l:'Marker '+(i+1)+' ('+m.id+')'}));
if(e.kind==='seq')return[1,2,3,4,5,6].filter(n=>!cm.usedNums.includes(n)).map(n=>({id:String(n),l:'Číslo '+n}));return[];}
function chResolve(s,ev){const cm=s.ao.cm;if(cm.type==='reboot'){const a=cm.rb,v=Object.values(a),ids=MK(s).map((m,i)=>String(i+1));let inert;if(v[0]===v[1])inert=v[0];else inert=ids.find(x=>!v.includes(x));cm.inert={};if(inert)cm.inert[MK(s)[+inert-1].id]=true;ev.push({t:'aoCm',what:'reboot',inert:inert?MK(s)[+inert-1].id:null});cm.rb={};}}
const _la=legalActions;legalActions=function(s,geo){
if(s&&s.ao&&s.ao.ch&&!s.ao.ini&&!s.ao.sel&&!s.ao.plc&&s.phase!=='ended'){const e=s.ao.ch.q[0];return chOpts(s,e).map(o=>({type:'aoCh',player:e.p,card:o.id}));}
const base=_la(s,geo);
if(!s||!s.ao||!s.ao.cm||s.ao.ini||s.ao.sel||s.ao.plc||s.ao.ch||s.phase!=='firefight'||!s.current||s.react||s.fight||s.mode||s.tp<2)return base;
const o=s.operatives[s.current];if(!o||o.removed)return base;const p=o.owner,q=oppo(s,p),cm=s.ao.cm,g=gg(geo);if(g.inEnemyControlRange(s,o.id))return base;
const left=aplEff(o)-o.spent,out=[],add=(kind,marker,ap)=>{if(left>=(ap||1))out.push({type:'aoAct',kind,operativeId:o.id,player:p,marker,ap:ap||1});};
const ms=MK(s),here=ms.filter(m=>g.contests(s,o.id,m)&&ctl(s,g,m)===p);
if(cm.type==='orb')for(const m of here)if(cm.orbAt===m.id){if(m.role==='centre'){for(const t of ms)if(t.role==='A'||t.role==='B')add('moveOrb',t.id);}else add('moveOrb',(ms.find(x=>x.role==='centre')||ms[0]).id);}
if(cm.type==='energy'){const ap=s.tp===2?3:s.tp===3?2:1;if(!Object.values(cm.carry).includes(o.id))for(const m of ms)if(!cm.carry[m.id]&&g.contests(s,o.id,m))add('pickCell',m.id,ap);}
if(cm.type==='download'&&s.tp>=3)for(const m of here)if((m.role==='centre'||m.role===q)&&!cm.downloaded[m.id])add('download',m.id);
if(cm.type==='data'){for(const m of here){if(cm.comp[m.id]!==s.tp)add('compile',m.id);if(s.tp===4&&(cm.data[m.id]||0)>0)add('send',m.id);}}
if(cm.type==='reboot')for(const m of here)if(cm.inert[m.id])add('reboot',m.id,2);
if(cm.type==='align')for(const m of here)if(cm.aligned[m.id]!==p)add('convert',m.id);
if(cm.type==='sacred')for(const m of here)if(cm.consec[m.id]===q&&!alive(s,q).some(e=>g.contests(s,e.id,m)))add('desecrate',m.id);
if(cm.type==='key'){const its=items(s),k=its.find(i=>i.kind==='key'&&i.owner===p);if(!cm.extracted[p]){if(!Object.values(cm.carry).includes(o.id))for(const m of here)if(m.role===q)add('extract',m.id);}else if(k&&!k.carrier&&g.contests(s,o.id,k))add('pickKey',k.id);}
if(cm.type==='pulse'&&cm.sigTp[p]!==s.tp)for(const m of here)if(!cm.activated[m.id])add('signal',m.id);
if(cm.type==='unlock'){const src=ms.find(m=>cm.unlock[p]===m.id&&here.includes(m));if(src)for(const t of ms)if(t.id!==src.id)add('input',t.id);}
return out.length?[...base,...out]:base;};
const KINDS=['moveOrb','pickCell','download','compile','send','reboot','convert','desecrate','extract','pickKey','signal','input'];
const _aa=applyAction;applyAction=function(state,action,geo){
if(action&&action.type==='aoCh'){if(!legalActions(state,geo).some(a=>a.type==='aoCh'&&a.player===action.player&&a.card===action.card))throw new Error('illegal action: aoCh');
const s=structuredClone(state),ev=[],e=s.ao.ch.q[0],cm=s.ao.cm,p=e.p;
if(e.kind==='stakeM'){cm.tmp=cm.tmp||{};cm.tmp[p]=action.card;cm.used[p].push(action.card);}
else if(e.kind==='stakeC'){cm.claims[p]={marker:cm.tmp[p],claim:action.card};ev.push({t:'aoCm',what:'stake',player:p,marker:cm.tmp[p],claim:action.card});}
else if(e.kind==='rb'){cm.rb=cm.rb||{};cm.rb[p]=action.card;}
else if(e.kind==='seq'){cm.num[e.mk]=+action.card;cm.usedNums.push(+action.card);}
s.ao.ch.q.shift();if(!s.ao.ch.q.length){chResolve(s,ev);delete s.ao.ch;}
return{state:s,events:ev};}
if(action&&action.type==='aoAct'&&KINDS.includes(action.kind)){
const L=legalActions(state,geo).find(a=>a.type==='aoAct'&&a.kind===action.kind&&a.operativeId===action.operativeId&&a.marker===action.marker);if(!L)throw new Error('illegal action: '+action.kind);
const s=structuredClone(state),ev=[],o=s.operatives[action.operativeId],p=o.owner,q=oppo(s,p),cm=s.ao.cm,g=gg(geo),m=MK(s).find(x=>x.id===action.marker);
o.spent+=L.ap||1;o.done.push(action.kind);
if(action.kind==='moveOrb'){cm.orbAt=action.marker;}
else if(action.kind==='pickCell'){cm.carry[action.marker]=o.id;}
else if(action.kind==='download'){cm.downloaded[action.marker]=true;if(s.tp===3)critAdd(s,ev,p,1,'download');else if(s.tp===4)critAdd(s,ev,p,2,'download');}
else if(action.kind==='compile'){cm.data[action.marker]=(cm.data[action.marker]||0)+1;cm.comp[action.marker]=s.tp;cm.ct=cm.ct||{};cm.ct[s.tp+':'+p]=(cm.ct[s.tp+':'+p]||0)+1;}
else if(action.kind==='send'){const n=cm.data[action.marker]||0;cm.data[action.marker]=0;critAdd(s,ev,p,n,'data');}
else if(action.kind==='reboot'){delete cm.inert[action.marker];}
else if(action.kind==='convert'){cm.aligned[action.marker]=p;}
else if(action.kind==='desecrate'){delete cm.consec[action.marker];critAdd(s,ev,p,1,'sacred');}
else if(action.kind==='extract'){cm.extracted[p]=true;const k=items(s);const id='i'+(++s.ao.iid);k.push({id,kind:'key',owner:p,x:o.pos.x,y:o.pos.y,carrier:o.id});critAdd(s,ev,p,1,'key');}
else if(action.kind==='pickKey'){const k=items(s).find(i=>i.id===action.marker);if(k)k.carrier=o.id;}
else if(action.kind==='signal'){cm.activated[action.marker]=true;cm.sigTp[p]=s.tp;const n=mine(s,g,p).length;critAdd(s,ev,p,n>=3?2:n===2?1:0,'pulse');}
else if(action.kind==='input'){cm.unlock[p]=action.marker;if(!cm.inputDone[p]){cm.inputDone[p]=true;critAdd(s,ev,p,m&&m.role===q?2:1,'unlock');}}
ev.push({t:'aoCm',what:action.kind,player:p,marker:action.marker});syncCarry(s);return{state:s,events:ev};}
const r=_aa(state,action,geo);
try{if(r.state.ao&&r.state.ao.cm){syncCarry(r.state);if(action&&action.type==='aoChoose'&&r.state.tp>1&&!r.state.ao.ini)chStart(r.state,r.events);}}catch(e){r.state.ao.err=String(e&&e.message);}
return r;};
const _oi=onIncapacitated;onIncapacitated=function(s,ev,v){_oi(s,ev,v);if(s.ao&&s.ao.cm){try{syncCarry(s);}catch(e){}}};
function cmTpEnd(s,ev,geo){const cm=s.ao.cm,g=gg(geo),ms=MK(s),fin=s.tp>=s.maxTp;
const cnt=p=>mine(s,g,p).length;
for(const p of s.order){const q=oppo(s,p),t=cm.type,c=mine(s,g,p),more=cnt(p)>cnt(q);
if(t==='orb')critAdd(s,ev,p,c.filter(m=>m.id!==cm.orbAt).length,'orb');
else if(t==='stake'){if(more)critAdd(s,ev,p,1,'stake');const cl=cm.claims[p];if(cl){const m=ms.find(x=>x.id===cl.marker);const ok=cl.claim==='control'?ctl(s,g,m)===p:!alive(s,q).some(e=>g.contests(s,e.id,m));if(ok)critAdd(s,ev,p,1,'stake');}}
else if(t==='energy'){if(more)critAdd(s,ev,p,1,'energy');if(fin)critAdd(s,ev,p,Object.values(cm.carry).filter(id=>s.operatives[id]&&s.operatives[id].owner===p).length,'energy');}
else if(t==='download'){const f=x=>c.filter(m=>!cm.downloaded[m.id]).length;const o2=mine(s,g,q).filter(m=>!cm.downloaded[m.id]).length;if(f()>o2)critAdd(s,ev,p,1,'download');}
else if(t==='data'){if(s.tp===2||s.tp===3){const a=(cm.ct||{})[s.tp+':'+p]||0,b=(cm.ct||{})[s.tp+':'+q]||0;if(a>b)critAdd(s,ev,p,1,'data');}}
else if(t==='reboot')critAdd(s,ev,p,c.filter(m=>!cm.inert[m.id]).length,'reboot');
else if(t==='align')critAdd(s,ev,p,Math.min(2,ms.filter(m=>cm.aligned[m.id]===p).length),'align');
else if(t==='sacred'){for(const m of c)if(!cm.consec[m.id])cm.consec[m.id]=p;critAdd(s,ev,p,c.filter(m=>cm.consec[m.id]===p).length,'sacred');}
else if(t==='key'){if(more)critAdd(s,ev,p,1,'key');if(fin){const k=items(s).find(i=>i.kind==='key'&&i.owner===p),ref=k?{id:k.id,x:k.x,y:k.y}:ms.find(m=>m.role===q);if(ref){const ctr=ctl(s,g,ref)===p,con=alive(s,p).some(o=>g.contests(s,o.id,ref));critAdd(s,ev,p,ctr?2:con?1:0,'key');}}}
else if(t==='pulse'){if(c.some(m=>cm.activated[m.id]))critAdd(s,ev,p,1,'pulse');}
else if(t==='unlock'){if(more)critAdd(s,ev,p,1,'unlock');if(fin){const m=ms.find(x=>x.id===cm.unlock[p]);if(m&&ctl(s,g,m)===p)critAdd(s,ev,p,m.role==='centre'?2:3,'unlock');}}
else if(t==='sequence'){for(const m of c)if(cm.num[m.id])cm.seq[p].push(cm.num[m.id]);if(fin){const u=[...new Set(cm.seq[p])].sort((a,b)=>a-b);let best=0,run=0,prev=-9;for(const n of u){run=n===prev+1?run+1:1;prev=n;if(run>best)best=run;}critAdd(s,ev,p,best,'sequence');}}}
if(cm.type==='sequence')cm.num={};}
const _met=missionEndTp;missionEndTp=function(s,ev,geo){if(s.ao&&s.ao.cm&&s.mission&&s.tp>1){try{cmTpEnd(s,ev,geo);}catch(e){s.ao.err=String(e&&e.message);}}return _met(s,ev,geo);};
const _lw=locWhy;locWhy=function(w){if(String(w).indexOf('crit:')===0){const k=w.slice(5);return'Crit op: '+(NAME[k]||k);}return _lw(w);};
const _fmt=fmt;fmt=function(e){if(e.t==='aoCrit')return'Crit op: '+e.name+' ('+e.n+')';
if(e.t==='aoCm'){const m=e.marker||'';switch(e.what){case'moveOrb':return'Orb přesunut na '+m;case'pickCell':return'Hráč '+e.player+' zvedá Energy Cell '+m;case'download':return'Hráč '+e.player+' stahuje '+m;case'compile':return'Hráč '+e.player+' sbírá data na '+m;case'send':return'Hráč '+e.player+' odesílá data z '+m;case'reboot':return e.player?'Hráč '+e.player+' restartuje '+m:'Inertní marker: '+(e.inert||'žádný');case'convert':return'Hráč '+e.player+' převádí Data-Spirit '+m;case'desecrate':return'Hráč '+e.player+' znesvěcuje '+m;case'extract':return'Hráč '+e.player+' získává Key marker';case'pickKey':return'Hráč '+e.player+' zvedá Key marker';case'signal':return'Hráč '+e.player+' aktivuje '+m;case'input':return'Hráč '+e.player+' vkládá kód → '+m;case'stake':return'Hráč '+e.player+' tvrdí: '+m+' ('+(e.claim==='control'?'ovládání':'bez kontestace')+')';}}
return _fmt(e);};
const L2={cs:{'act.moveOrb':'Move Orb (přesunout Orb)','act.pickCell':'Pick Up Marker (Energy Cell)','act.download':'Download (stáhnout)','act.compile':'Compile Data','act.send':'Send Data','act.convert':'Convert Data-Spirit','act.desecrate':'Desecrate (znesvětit)','act.extract':'Extract Key','act.pickKey':'Pick Up Key marker','act.signal':'Direct Signal','act.input':'Input Code'},en:{'act.moveOrb':'Move Orb','act.pickCell':'Pick Up Marker (Energy Cell)','act.download':'Download','act.compile':'Compile Data','act.send':'Send Data','act.convert':'Convert Data-Spirit','act.desecrate':'Desecrate','act.extract':'Extract Key','act.pickKey':'Pick Up Key marker','act.signal':'Direct Signal','act.input':'Input Code'}};
for(const k of Object.keys(L2)){LOCA[k]=Object.assign(LOCA[k]||{},L2[k]);}
LOCA.cs['act.reboot']='Reboot (restartovat)';LOCA.en['act.reboot']='Reboot';
const _lg=launchGame;launchGame=function(){_lg();try{if(S&&S.ao&&S.mission&&!S.ao.cm&&!S.ao.critDone){const rng=createRng(S.rng),a=rng.d6(),b=rng.d6();S.rng=rng.state;S.mission.critOp=((a-1)*6+(b-1))%9+1;S.ao.critDone=true;cmInit(S);log.push({t:'aoCrit',n:S.mission.critOp,name:critName(S)});render();}}catch(e){}};
let ack=null;
const CH_T={stakeM:'Stake Claim · vyber marker',stakeC:'Stake Claim · tvrzení',rb:'Reboot · tajně zvol číslo markeru',seq:'Sequence Code · přiřaď číslo kódu'};
const _gp=gambitPanel;gambitPanel=function(add,h,L){if(S.ao&&S.ao.ch&&!S.ao.ini&&!S.ao.sel&&!S.ao.plc){const e=S.ao.ch.q[0];h(CH_T[e.kind]||'Crit op');
if(e.kind==='seq'){const mkr=S.mission.markers.find(m=>m.id===e.mk);add(E('p','hint','Hráč '+e.p+': číslo pro marker '+(mkr?mkr.id:'')+'.'));}else add(E('p','hint','Hráč '+e.p+(e.secret?' (tajná volba)':'')+'.'));
if(e.secret&&ack!==e.p+':'+S.ao.ch.q.length){add(btn('Jsem hráč '+e.p+' – zobrazit volbu',()=>{ack=e.p+':'+S.ao.ch.q.length;render();},'pri'));return;}
const o=chOpts(S,e);for(const a of L){const lab=(o.find(x=>x.id===a.card)||{}).l||a.card;add(btn(lab,()=>doApply(a),''));}return;}
_gp(add,h,L);};
const _c39=chips;chips=function(){_c39();try{const c=el('chips'),pop=c&&c.querySelector('.cppop');if(!pop||!S||!S.ao||!S.mission)return;const rw=E('div','cprow');rw.appendChild(E('div','cplab','Crit op'));const v=E('div','cpval');v.appendChild(E('b','',critName(S)));rw.appendChild(v);pop.appendChild(rw);}catch(e){}};
const _pt=paint;paint=function(now){_pt(now);try{if(mode!=='game'||PG||!S||!S.ao||!S.ao.cm||!S.mission)return;const cm=S.ao.cm,B=basis(),sc=cv.width/(innerWidth||cv.width),f=Math.max(10,Math.round(14*sc));
cx.save();cx.textAlign='center';cx.font='600 '+f+'px Barlow Condensed, Arial Narrow, sans-serif';
for(const m of S.mission.markers){const tags=[];const t=cm.type;
if(t==='orb'&&cm.orbAt===m.id)tags.push('ORB');if(t==='download'&&cm.downloaded[m.id])tags.push('DOWNLOADED');if(t==='data'&&cm.data[m.id])tags.push('DATA '+cm.data[m.id]);if(t==='reboot'&&cm.inert[m.id])tags.push('INERT');
if(t==='align'&&cm.aligned[m.id])tags.push('ALIGNED '+cm.aligned[m.id]);if(t==='sacred'&&cm.consec[m.id])tags.push('SACRED '+cm.consec[m.id]);if(t==='pulse'&&cm.activated[m.id])tags.push('SIGNAL');
if(t==='unlock')for(const p of S.order)if(cm.unlock[p]===m.id)tags.push('UNLOCK '+p);if(t==='sequence'&&cm.num[m.id])tags.push('Nº '+cm.num[m.id]);if(t==='energy'&&cm.carry[m.id])tags.push('CELL');
if(!tags.length)continue;const p=proj([m.x,m.y,0.4],B);let y=p[1]+f*2.2;for(const tx of tags){const w=cx.measureText(tx).width+8*sc;cx.fillStyle='rgba(10,12,14,.9)';cx.fillRect(p[0]-w/2,y-f,w,f+5*sc);cx.strokeStyle='#e8c34a';cx.lineWidth=1;cx.strokeRect(p[0]-w/2,y-f,w,f+5*sc);cx.fillStyle='#fff';cx.fillText(tx,p[0],y);y+=f+7*sc;}}
cx.restore();}catch(e){}};
window.__ao39={cmInit,chStart,CRIT,NAME};
}
}
