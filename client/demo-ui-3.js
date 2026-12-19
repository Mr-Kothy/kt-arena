function renderMain(){draw();const P=el('panel');P.innerHTML='';const add=(x)=>P.appendChild(x);const h=t=>{add(E('div','h',t));};
chips();if(msg&&msg!==lastMsg)toast(msg);lastMsg=msg;
if(mode==='models'){renderModels(P,add,h);return;}
if(mode==='editor'){renderEditor(P,add,h);return;}
if(PG){renderPregame(P,add,h);return;}
const L=legalActions(S,geo);if(S.react){reactPanel(add,h,L);const lg0=el('log');lg0.textContent=log.slice(-60).map(fmt).join('\n');return;}
const who=S.phase==='deploy'?(S.deploy.step==='zone'?S.initiative:S.deploy.cur):S.phase==='strategy'?S.turn:S.active;
const ban=E('div','banner');ban.style.setProperty('--c',(OWN[who]||{}).c||'#888');
ban.appendChild(E('b','',loc(S.phase==='ended'?'ban.ended':S.phase==='deploy'?'ban.deploy':S.phase==='strategy'?'ban.strategy':S.fight?'ban.fight':S.current?'ban.activation':'ban.firefight')));ban.appendChild(E('span','',who&&S.phase!=='ended'?loc('ban.player',{p:who,team:teamName(who)}):''));add(ban);
if(S.phase==='ended'){add(E('div','result',S.joint?loc(S.joint.result==='win'?'res.win':'res.lose'):loc('res.pvp',{a:S.mission.vp.A,b:S.mission.vp.B,w:S.mission.winner?loc('res.winner',{p:S.mission.winner}):loc('res.draw')})));add(btn(loc('btn.newGame'),()=>startKind(gameKind),'pri'));}
else if(pend){add(E('p','hint',loc('hint.counteract',{k:loc('act.'+pend.kind)})));add(btn(loc('btn.confirmMove'),()=>doApply({...pend,path:path.slice()}),'pri'));add(btn(loc('btn.cancel'),()=>{pend=null;path=[];render();},'ghost'));}
else if(S.phase==='deploy')deployPanel(add,h,L);
else if(S.phase==='strategy'){activeFx(add,h);gambitPanel(add,h,L);}
else if(S.fight){h(loc('fight.title'));const row=E('div','row');for(const a of L){const b=btn(lbl(a),()=>doApply(a));row.appendChild(b);}add(row);}
else if(nodeMode){nodePanel(add,h);}
else{activeFx(add,h);unitCard(add,h,L);}
const lg=el('log');lg.textContent=log.slice(-60).map(fmt).join('\n');lg.scrollTop=lg.scrollHeight;}
function lbl(a){const o=a.operativeId&&S.operatives[a.operativeId];
if(a.type==='endActivation')return loc('btn.endActivation');if(a.type==='declineCounteract')return loc('btn.declineCounteract');if(a.type==='passGambit')return loc('btn.passGambit',{p:a.player});
if(a.type.startsWith('fight'))return loc('fight.'+a.type.replace('fight','').toLowerCase())+' '+(a.die||'')+(a.blocks?' → '+a.blocks:'')+(a.weapon!==undefined?' · '+S.operatives[a.operativeId].weapons[a.weapon].name:'');
return(a.weapon!==undefined&&a.target?o.weapons[a.weapon].name+' → '+nm(a.target):loc('act.'+a.kind)+(o?' '+o.name:''))+(a.marker?' @ '+a.marker:'')+(a.kind==='stunGrenade'&&a.target?' → '+nm(a.target):'');}

function cardEl(o){const apl=o.apl+(o.aplBonus||0)-(o.stun?1:0),inj=o.wounds<o.maxWounds/2,mv=inj?Math.max(4,o.move-2):o.move,cur=S.current===o.id,col=(OWN[o.owner]||{}).c||'#888';
const card=E('div','card');card.style.setProperty('--tc',col);
const ch=E('div','ch');ch.appendChild(E('span','nm',o.name));ch.appendChild(E('span','id',o.id+' · '+teamName(o.owner)));card.appendChild(ch);
const st=E('div','stats');const cell=(l,v,low)=>{const d=E('div',low?'low':'');d.appendChild(E('i','',l));d.appendChild(E('b','',v));st.appendChild(d);};
cell(loc('stat.apl'),apl);cell(loc('stat.move'),mv+'″',inj);cell(loc('stat.save'),o.save+'+');cell(loc('stat.wounds'),o.wounds+'/'+o.maxWounds,inj);card.appendChild(st);
const bar=E('div','bar'+(inj?' low':''));const bi=E('i');bi.style.width=Math.max(0,Math.round(100*o.wounds/o.maxWounds))+'%';bar.appendChild(bi);card.appendChild(bar);
const meta=E('div','meta');const act=cur||o.spent>0||o.done.length;
if(act)meta.appendChild(E('span','tag '+(o.order==='engage'?'eng':'con'),loc('order.'+o.order)));else meta.appendChild(E('span','tag',loc(o.ready?'tag.ready':'tag.expended')));
if(o.stun)meta.appendChild(E('span','tag',loc('tag.stunned')));if(inj)meta.appendChild(E('span','tag',loc('tag.injured')));
if(cur){const pips=E('span','pips');for(let i=0;i<apl;i++)pips.appendChild(E('u',i<apl-o.spent?'on':''));meta.appendChild(E('span','',o.done.length?o.done.map(k=>loc('act.'+k)).join(' + '):''));meta.appendChild(pips);}
card.appendChild(meta);
const tb=E('table','wp');tb.innerHTML='<tr><th></th><th>'+loc('wp.weapon')+'</th><th>A</th><th>Hit</th><th>Dmg</th><th>'+loc('wp.rules')+'</th></tr>';
for(const w of o.weapons){const tr=E('tr');tr.innerHTML='<td class="m">'+(w.type==='melee'?'M':'R')+'</td><td class="n"></td><td>'+w.atk+'</td><td>'+w.hit+'+</td><td>'+w.dmg[0]+'/'+w.dmg[1]+'</td><td class="r"></td>';
tr.children[1].textContent=w.name;tr.children[5].textContent=(w.wr||[]).map(r=>r.id+(r.x!==undefined?' '+r.x:'')).join(', ');tb.appendChild(tr);}
card.appendChild(tb);return card;}
let selFoe=null;
function ownerNow(){if(S.phase==='deploy')return S.deploy.step==='zone'?S.initiative:S.deploy.cur;if(S.phase==='strategy')return S.turn;return S.active;}
function renderCards(){for(const[id,get,clr]of[['cardL',()=>selOp,()=>{selOp=null;}],['cardR',()=>selFoe,()=>{selFoe=null;}]]){const host=el(id),sid=get(),o=(!PG&&mode==='game'&&sid)?S.operatives[sid]:null;host.innerHTML='';
if(o&&!o.removed){host.appendChild(cardEl(o));const x=document.createElement('button');x.className='xb';x.textContent='\u2715';x.onclick=()=>{clr();render();};host.appendChild(x);host.classList.add('show');}else host.classList.remove('show');}}
function unitCard(add,h,L){
const canAct=L.filter(a=>a.type==='activate');
if(S.current)selOp=S.current;
if(canAct.length){h(loc('unit.ready'));const row=E('div','row');
for(const id of[...new Set(canAct.map(a=>a.operativeId))]){const o=S.operatives[id],b=btn(id+' '+o.name,()=>{selOp=id;render();},id===selOp?'pri':'');b.style.fontSize='14px';row.appendChild(b);}add(row);
if(!selOp||!canAct.some(a=>a.operativeId===selOp))add(E('p','hint',loc('unit.pick')));}
const o=selOp&&S.operatives[selOp];
if(o&&!o.removed){
const apl=o.apl-(o.stun?1:0),inj=o.wounds<o.maxWounds/2,mv=inj?Math.max(4,o.move-2):o.move,cur=S.current===o.id,col=(OWN[o.owner]||{}).c||'#888';
if(canAct.some(a=>a.operativeId===o.id)){h(loc('act.title'));
const b1=btn(loc('order.engage'),()=>doApply({type:'activate',operativeId:o.id,order:'engage'}),'pri'),b2=btn(loc('order.conceal'),()=>doApply({type:'activate',operativeId:o.id,order:'conceal'}));
for(const[b,t]of[[b1,loc('act.engage.h')],[b2,loc('act.conceal.h')]]){const s=E('small','',' – '+t);s.style.cssText='font-family:var(--body);text-transform:none;letter-spacing:0;font-weight:400;font-size:12px;opacity:.8';b.appendChild(s);}
add(b1);add(b2);}
if(cur)add(E('p','hint',loc('hint.drag')));}
const rest=L.filter(a=>a.type!=='activate'&&a.type!=='ploy'&&!(S.current&&MOVEKINDS.includes(a.kind)));
const groups={};for(const a of rest){const k=a.type==='endActivation'||a.type==='declineCounteract'?'_end':(a.type==='counteract'?'Counteract: ':'')+loc('act.'+a.kind);(groups[k]=groups[k]||[]).push(a);}
for(const[k,arr]of Object.entries(groups)){if(k==='_end')continue;h(k);const row=E('div','row');for(const a of arr){const b=btn(lbl(a),()=>{if(MOVEKINDS.includes(a.kind)){pend=a;path=[];render();}else if(a.kind==='smokeGrenade'){smokeMode=a;msg=loc('smoke.hint');render();}else doApply(a);});b.style.fontSize='14px';row.appendChild(b);}add(row);}
if(groups._end)for(const a of groups._end)add(btn(lbl(a),()=>doApply(a),S.current?'pri':'ghost'));
if(S.current&&undoStack.length)add(btn(loc('btn.undo'),undoMove,'ghost'));
ployButtons(add,h,L);}
function ensureThumbs(){if(Object.keys(thumbs).length)return;const saved={...CAM};try{for(const id of Object.keys(MODELS)){Object.assign(CAM,{yaw:0.6,pitch:0.55,dist:16});modelCam(id);paintModelView(id,basis());const c=document.createElement('canvas');c.width=130;c.height=95;c.getContext('2d').drawImage(cv,0,0,130,95);thumbs[id]=c.toDataURL();}}catch(e){}Object.assign(CAM,saved);}
function renderModels(P,add,h){h(loc('mdl.title'));
const nt=document.createElement('div');nt.style.fontSize='12px';nt.style.color='#aaa';nt.textContent=loc('mdl.help');add(nt);
for(const s of SLOTS){const a=MAP[s[0]];add(btn(s[0]+' – '+s[1]+' → '+a.m+(a.r?loc('mdl.manualRot',{d:a.r*90}):''),()=>{selSlot=s[0];modelCam(MAP[s[0]].m,MAP[s[0]]);render();},s[0]===selSlot?'ok':''));}
const cur=MAP[selSlot],mm=OM(cur),sd=SLOTS.find(s=>s[0]===selSlot);
h(loc('mdl.selected',{s:selSlot,m:cur.m}));
if(sd[2]){const f=VOLKUS.features.find(x=>x.id===sd[2]),pl=placementOf(f,layoutEntry(sd[2])),mis=fitMismatch(mm,(bestRot(mm,pl)+cur.r)%4,pl);const d=document.createElement('div');d.style.fontSize='12px';d.textContent=loc('mdl.size',{w:pl.wCm,h:pl.hCm,ht:pl.htCm,a:(mis.aspect*100).toFixed(0),b:(mis.height*100).toFixed(0)});add(d);}
h(loc('mdl.rotation'));
const sl=(label,key,mn,mx,st)=>{const w=document.createElement('div'),sp=document.createElement('span'),i=document.createElement('input'),v=document.createElement('span');sp.textContent=label+' ';i.type='range';i.min=mn;i.max=mx;i.step=st;i.value=cur[key];i.style.width='55%';v.textContent=' '+(+cur[key]).toFixed(1)+'°';
i.oninput=()=>{cur[key]=+i.value;v.textContent=' '+(+cur[key]).toFixed(1)+'°';modelCam(cur.m,cur);dirty=true;};i.onchange=()=>{saveMap();render();};w.appendChild(sp);w.appendChild(i);w.appendChild(v);add(w);};
sl(loc('mdl.yaw'),'y',-180,180,0.5);sl(loc('mdl.pitch'),'p',-45,45,0.5);sl(loc('mdl.roll'),'q',-45,45,0.5);
const row=document.createElement('div');row.style.display='flex';row.style.gap='3px';row.style.flexWrap='wrap';for(const dl of[-15,-5,-1,1,5,15]){const b=btn((dl>0?'+':'')+dl+'°',()=>{cur.y=Math.round(((cur.y+dl+540)%360-180)*10)/10;saveMap();render();});b.style.width='auto';b.style.display='inline-block';row.appendChild(b);}add(row);
add(btn(loc('mdl.autoOne'),()=>{const t=orient(MODELS[cur.m],{y:0,p:cur.p,q:cur.q});cur.y=Math.round(autoYaw(t)*10)/10;saveMap();render();}));
add(btn(loc('mdl.autoAll'),()=>{for(const s of SLOTS){const e=MAP[s[0]],t=orient(MODELS[e.m],{y:0,p:e.p,q:e.q}),y=autoYaw(t),o=orient(t,{y});if(o.ext[0]*o.ext[2]<t.ext[0]*t.ext[2]*0.92)e.y=Math.round(y*10)/10;}saveMap();render();}));
add(btn(loc('mdl.reset'),()=>{cur.y=0;cur.p=0;cur.q=0;saveMap();render();}));
add(btn(loc('mdl.add90'),()=>{cur.r=(cur.r+1)%4;saveMap();render();}));
h(loc('mdl.list',{s:selSlot}));
const grid=document.createElement('div');grid.style.display='flex';grid.style.flexWrap='wrap';grid.style.gap='4px';
for(const id of Object.keys(MODELS)){const c=document.createElement('div');c.style.cssText='width:130px;cursor:pointer;border:2px solid '+(id===cur.m?'#e8c34a':'#444')+';font-size:11px;text-align:center';
if(thumbs[id]){const im=document.createElement('img');im.src=thumbs[id];im.style.width='100%';c.appendChild(im);}
const used=SLOTS.filter(s=>MAP[s[0]].m===id).map(s=>s[0]).join(',');const lb=document.createElement('div');lb.textContent=id+(used?' → '+used:'')+'  '+MODELS[id].ext.map(v=>v.toFixed(1)).join('x');c.appendChild(lb);
c.onclick=()=>{cur.m=id;cur.y=0;cur.p=0;cur.q=0;saveMap();modelCam(id,cur);render();};grid.appendChild(c);}add(grid);
h(loc('mdl.show'));add(btn(loc('mdl.inGame',{v:loc(SHOWM?'mdl.on':'mdl.off')}),()=>{SHOWM=!SHOWM;saveMap();render();},SHOWM?'ok':''));
add(btn(loc('mdl.defaults'),()=>{MAP=defMap();MD.map=MAP;saveMap();render();}));
const ta=document.createElement('textarea');ta.rows=4;ta.style.width='100%';add(btn(loc('mdl.export'),()=>{ta.value=JSON.stringify(MAP);}));add(ta);
add(btn(loc('mdl.import'),()=>{try{const j=JSON.parse(ta.value);if(!SLOTS.every(s=>j[s[0]]&&MODELS[j[s[0]].m]))throw new Error(loc('mdl.invalid'));MAP=fixMap(j);MD.map=MAP;saveMap();render();}catch(err){const d=document.createElement('div');d.className='err';d.textContent=loc('mdl.importFailed',{m:err.message});add(d);}}));
add(btn(loc('mdl.back'),()=>startKind(gameKind),'ok'));}
let keepMap=false;function syncMap(){if(typeof MSELS!=='undefined')for(const s of MSELS)s.value=CURMAP;}
function layoutEntry(id){return LAYOUT.find(l=>l.id===id);}
function changed(){if(!keepMap)CURMAP='custom';keepMap=false;syncMap();rebuild();saveLayout();render();}
function renderEditor(P,add,h){h(loc('ed.title'));
const note=document.createElement('div');note.textContent=loc('ed.help');note.style.fontSize='12px';note.style.color='#aaa';add(note);
if(problems.length){h(loc('ed.problems',{n:problems.length}));for(const p of problems){const d=document.createElement('div');d.className='err';d.textContent=p.id+': '+(p.kind==='overlap'?loc('ed.overlap',{x:p.other}):p.kind==='outside'?loc('ed.outside'):loc('ed.blocksStart'));add(d);}}else{const d=document.createElement('div');d.textContent=loc('ed.layoutOk');add(d);}
if(objProblems.length){h(loc('ed.objProblems',{n:objProblems.length}));for(const p of objProblems){const d=document.createElement('div');d.className='err';d.textContent=p.id+': '+({edge:loc('ed.obj.edge'),'not-on-centreline':loc('ed.obj.centre'),territory:loc('ed.obj.territory'),'too-close':loc('ed.obj.close',{x:p.other}),'in-terrain':loc('ed.obj.terrain',{x:p.other})})[p.kind];add(d);}}else{const d=document.createElement('div');d.textContent=loc('ed.objOk');add(d);}
h(loc('ed.objectives'));for(const o of OBJ)add(btn(o.id+' ('+o.role+')',()=>{selObj=o.id;selId=null;render();},o.id===selObj?'ok':''));
if(selObj){const o=OBJ.find(x=>x.id===selObj);for(const[k,l]of[['x',loc('ed.xin')],['y',loc('ed.yin')]]){const w=document.createElement('div'),sp=document.createElement('span'),i=document.createElement('input');sp.textContent=l+' ';i.type='number';i.step=0.1;i.value=+o[k].toFixed(2);i.style.width='80px';i.onchange=()=>{const v=parseFloat(i.value);if(!isFinite(v))return;o[k]=v;if(o.role==='centre')o.x=15;changed();};w.appendChild(sp);w.appendChild(i);add(w);}}
h(loc('ed.critNew'));for(const[v,l]of[[0,loc('ed.random')],[1,'1 '+loc('crit.1')],[2,'2 '+loc('crit.2')],[3,'3 '+loc('crit.3')]])add(btn(l+(CRIT===v?' ✓':''),()=>{CRIT=v;render();},CRIT===v?'ok':''));
h(loc('ed.pieces'));for(const f of VOLKUS.features)add(btn(f.id+' ('+f.type+')'+(f.provisional?' *':''),()=>{selId=f.id;selObj=null;render();},f.id===selId?'ok':''));
if(selId){const f=VOLKUS.features.find(x=>x.id===selId),e=layoutEntry(selId),q=placementOf(f,e);h(loc('ed.picked',{s:selId}));
const field=(label,key,val,step)=>{const w=document.createElement('div');const l=document.createElement('span');l.textContent=label+' ';const i=document.createElement('input');i.type='number';i.step=step;i.value=val;i.style.width='80px';i.onchange=()=>{const v=parseFloat(i.value);if(!isFinite(v))return;e[key]=v;changed();};w.appendChild(l);w.appendChild(i);add(w);};
field(loc('ed.xin'),'x',+q.x.toFixed(2),0.1);field(loc('ed.yin'),'y',+q.y.toFixed(2),0.1);field(loc('ed.rot'),'rot',q.rot,5);field(loc('ed.width'),'wCm',q.wCm,0.5);field(loc('ed.depth'),'hCm',q.hCm,0.5);field(loc('ed.height'),'htCm',q.htCm,0.5);
add(btn(loc('ed.rotM15'),()=>{e.rot=((e.rot||0)-15+360)%360;changed();}));add(btn(loc('ed.rotP15'),()=>{e.rot=((e.rot||0)+15)%360;changed();}));add(btn(loc('ed.rotP90'),()=>{e.rot=((e.rot||0)+90)%360;changed();}));}
h(loc('ed.layout'));add(btn(loc('ed.resetLayout'),()=>{CURMAP='custom';LAYOUT=JSON.parse(JSON.stringify(VOLKUS.layout));OBJ=JSON.parse(JSON.stringify(VOLKUS.objectives));selId=null;selObj=null;changed();}));
const ta=document.createElement('textarea');ta.rows=5;ta.style.width='100%';ta.placeholder=loc('ed.jsonPh');
add(btn(loc('ed.exportJson'),()=>{const s=JSON.stringify({layout:LAYOUT,objectives:OBJ},null,1);ta.value=s;try{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([s],{type:'application/json'}));a.download='volkus-layout.json';a.click();}catch(err){}}));
add(ta);add(btn(loc('ed.importJson'),()=>{try{const raw=JSON.parse(ta.value),j=Array.isArray(raw)?raw:raw.layout,ob=Array.isArray(raw)?null:raw.objectives;if(!Array.isArray(j)||j.some(x=>!VOLKUS.features.some(f=>f.id===x.id)||!isFinite(x.x)||!isFinite(x.y)))throw new Error(loc('mdl.invalid'));if(ob&&(!Array.isArray(ob)||ob.length!==3||ob.some(x=>!x.id||!x.role||!isFinite(x.x)||!isFinite(x.y))))throw new Error(loc('ed.badObjectives'));LAYOUT=j;if(ob)OBJ=ob;msg='';changed();}catch(err){const d=document.createElement('div');d.className='err';d.textContent=loc('mdl.importFailed',{m:err.message});add(d);}}));
add(btn(loc('ed.play'),()=>setMode('game'),'ok'));}
function enterModels(){mode='models';pend=null;path=[];ensureThumbs();Object.assign(CAM,{yaw:0.6,pitch:0.55,dist:18});modelCam(MAP[selSlot].m,MAP[selSlot]);render();}
function setMode(m){mdrag=null;mode=m;CAM.T=[15,11,0];pend=null;path=[];selId=null;selObj=null;rebuild();if(m==='game')beginPregame();else{S=shellGame();PG=null;log=[];msg='';}if(m==='editor')Object.assign(CAM,{yaw:Math.PI,pitch:1.5,dist:38});else if(problems.length)msg=loc('warn.layout',{n:problems.length});render();}

const ptr=new Map();let mv0=0,pd=0;
const ground=e=>{const r=cv.getBoundingClientRect();return unproj((e.clientX-r.left)*W/r.width,(e.clientY-r.top)*H/r.height,basis());};
cv.addEventListener('pointerdown',e=>{cv.setPointerCapture&&cv.setPointerCapture(e.pointerId);ptr.set(e.pointerId,[e.clientX,e.clientY]);mv0=0;
if((mdrag||ddrag||edrag)&&ptr.size>1){mdrag=null;ddrag=null;dgh=null;edrag=false;egh=null;dirty=true;}
if(mode==='game'&&ptr.size===1&&S.phase==='deploy'&&S.deploy.step==='equip'&&eqSel){edrag=true;egh=eqGhost(ground(e));dirty=true;return;}
if(mode==='game'&&ptr.size===1&&S.phase==='deploy'&&S.deploy.step==='place'){const o=S.operatives[selOp];if(o&&o.placed===false&&o.owner===S.deploy.cur){const q=ground(e);ddrag={id:o.id};dgh=deployCheck(o,q);dirty=true;return;}}
if(mode==='game'&&ptr.size===1&&!pend&&S.current&&!S.fight&&S.phase!=='ended'){const q=ground(e),o=S.operatives[S.current];if(o&&Math.hypot(q[0]-o.pos.x,q[1]-o.pos.y)<=o.baseMm/2/25.4+0.5){selOp=o.id;if(startMove(o)){mdrag.ghost=null;return;}}}
if(mode==='editor'&&ptr.size===1){const q=ground(e);const om=OBJ.find(o=>Math.hypot(q[0]-o.x,q[1]-o.y)<=MARKER_R+0.4);if(om){selObj=om.id;selId=null;edDrag={kind:'obj',id:om.id,dx:om.x-q[0],dy:om.y-q[1]};render();return;}let hit=null;for(const t of TERRAIN)if(inPoly(q,t.poly))hit=t;if(hit){const en=layoutEntry(hit.id);selId=hit.id;selObj=null;edDrag={kind:'terrain',id:hit.id,dx:en.x-q[0],dy:en.y-q[1]};render();return;}}
if(ptr.size===2){const[a,b]=[...ptr.values()];pd=Math.hypot(a[0]-b[0],a[1]-b[1]);}});
cv.addEventListener('pointermove',e=>{if(!ptr.has(e.pointerId))return;
if(edrag){egh=eqGhost(ground(e));dirty=true;return;}
if(ddrag){const o=S.operatives[ddrag.id];dgh=deployCheck(o,ground(e));dirty=true;return;}
if(mdrag){const q=ground(e);mdrag.ghost=pfGhost(S,geo,mdrag.id,mdrag.nav,mdrag.W,[q[0],q[1]]);mdrag.moved=true;dirty=true;return;}
if(edDrag){const q=ground(e),en=edDrag.kind==='obj'?OBJ.find(o=>o.id===edDrag.id):layoutEntry(edDrag.id);en.x=Math.round((q[0]+edDrag.dx)*10)/10;en.y=Math.round((q[1]+edDrag.dy)*10)/10;if(edDrag.kind==='obj'&&en.role==='centre')en.x=15;rebuild();render();return;}
const o=ptr.get(e.pointerId),dx=e.clientX-o[0],dy=e.clientY-o[1];ptr.set(e.pointerId,[e.clientX,e.clientY]);mv0+=Math.abs(dx)+Math.abs(dy);
if(ptr.size===1&&mv0>6){drag=true;CAM.yaw+=dx*0.008;CAM.pitch=Math.min(1.5,Math.max(mode==='models'?-1.5:0.25,CAM.pitch+dy*0.006));dirty=true;}
else if(ptr.size===2){const[a,b]=[...ptr.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pd){CAM.dist=Math.min(60,Math.max(7,CAM.dist*pd/d));dirty=true;}pd=d;drag=true;}});
const up=e=>{if(edDrag){edDrag=null;ptr.delete(e.pointerId);saveLayout();render();return;}
if(edrag){const g2=egh,sid=eqSel;edrag=false;egh=null;ptr.delete(e.pointerId);if(!ptr.size)drag=false;dirty=true;if(g2){if(g2.ok){doApply({type:'placeItem',player:S.deploy.cur,item:sid,x:g2.x,y:g2.y,rot:g2.rot});}else{msg=loc('err.prefix',{m:g2.reason||''});render();}}return;}
if(ddrag){const o=S.operatives[ddrag.id],g2=dgh;ddrag=null;dgh=null;ptr.delete(e.pointerId);if(!ptr.size)drag=false;dirty=true;if(o&&g2){if(g2.ok){const nxt=Object.values(S.operatives).find(q=>q.owner===o.owner&&q.placed===false&&q.id!==o.id&&!q.removed);doApply({type:'deploy',operativeId:o.id,player:o.owner,x:g2.x,y:g2.y});if(nxt)selOp=nxt.id;render();}else{msg=loc('err.prefix',{m:g2.reason||''});render();}}return;}
if(mdrag){const m=mdrag,gh=m.ghost,o=S.operatives[m.id];mdrag=null;ptr.delete(e.pointerId);if(!ptr.size)drag=false;dirty=true;
if(gh&&o&&Math.hypot(gh.end[0]-o.pos.x,gh.end[1]-o.pos.y)>0.3){if(gh.ok&&gh.plan){execPlan(gh.plan);}else{msg=loc('err.prefix',{m:gh.reason?locErr(gh.reason):loc('err.cantThere')});render();}}else render();return;}const was=ptr.size===1&&mv0<=6&&!drag;ptr.delete(e.pointerId);if(!ptr.size)drag=false;if(was&&smokeMode){const q=ground(e),a=smokeMode;smokeMode=null;doApply({...a,x:Math.round(q[0]*10)/10,y:Math.round(q[1]*10)/10});return;}
if(was&&nodeMode&&(S.phase==='strategy'||S.phase==='firefight')){nodeTap(ground(e));return;}
if(was&&PG&&PG.step==='objectives'){const q=ground(e);pgDo({type:'placeMarker',x:Math.round(q[0]*10)/10,y:Math.round(q[1]*10)/10});return;}
if(was&&!pend&&mode==='game'&&S.phase!=='ended'&&!PG){const q=ground(e);let hit=null,bd=1e9;for(const o of Object.values(S.operatives)){if(o.removed)continue;const d=Math.hypot(q[0]-o.pos.x,q[1]-o.pos.y);if(d<=o.baseMm/2/25.4+0.45&&d<bd){bd=d;hit=o;}}if(hit){const mine=S.joint?hit.owner==='A':hit.owner===ownerNow();if(mine)selOp=hit.id;else selFoe=hit.id;render();return;}if(!S.current){selOp=null;}selFoe=null;render();return;}
if(was&&pend){const r=cv.getBoundingClientRect(),q=unproj((e.clientX-r.left)*W/r.width,(e.clientY-r.top)*H/r.height,basis());if(q[0]>=0&&q[0]<=(gameKind==='joint'&&JM===3?33:30)&&q[1]>=0&&q[1]<=22){path.push(q);render();}}};
cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',e=>{ptr.delete(e.pointerId);drag=false;mdrag=null;ddrag=null;dgh=null;dirty=true;});
cv.addEventListener('wheel',e=>{e.preventDefault();CAM.dist=Math.min(60,Math.max(7,CAM.dist*Math.exp(e.deltaY*0.001)));dirty=true;},{passive:false});
el('v3d').onclick=()=>{Object.assign(CAM,CAM0);dirty=true;};
el('v2d').onclick=()=>{Object.assign(CAM,{yaw:Math.PI,pitch:1.5,dist:38});dirty=true;};
el('vrot').onclick=()=>{CAM.yaw+=Math.PI/2;dirty=true;};
const startKind=(k,m)=>{inGame=true;bgSpin=false;selFoe=null;selOp=null;mdrag=null;undoStack=[];gameKind=k;JM=m||JM;mode='game';CAM.T=[15,11,0];Object.assign(CAM,CAM0);rebuild();pend=null;path=[];beginPregame();};
el('mmod').onclick=()=>{if(!Object.keys(MODELS).length){msg=loc('err.modelsMissing');render();return;}inGame=true;enterModels();};el('medit').onclick=()=>{inGame=true;setMode('editor');};
el('kpvp').onclick=()=>startKind('pvp');el('kjoint').onclick=()=>startKind('joint',+el('jsel').value);const jdesc=()=>{el('jdesc').textContent=loc('menu.j'+el('jsel').value+'.s');};el('jsel').onchange=jdesc;el('lsel').addEventListener('change',()=>setTimeout(jdesc,0));jdesc();
el('reset').onclick=()=>startKind(gameKind);
let inGame=false;const menu=el('menu'),MSELS=[...document.querySelectorAll('.msel')],secs=[...document.querySelectorAll('.sec')],navBtns=[...document.querySelectorAll('#mnav button[data-sec]')];
function showSec(id){for(const s of secs)s.classList.toggle('on',s.getAttribute('data-sec')===id);for(const b of navBtns)b.classList.toggle('on',b.getAttribute('data-sec')===id);}
for(const b of navBtns)b.onclick=()=>showSec(b.getAttribute('data-sec'));
function syncMenu(){document.body.classList.toggle('menuMode',!inGame);el('mresume').hidden=!inGame;el('reset').hidden=!inGame;el('mmain').hidden=!inGame;for(const s of MSELS){s.disabled=inGame;s.title=inGame?loc('menu.map.disabled'):'';}}
function openMenu(){menu.classList.add('show');bgSpin=!inGame;syncMenu();dirty=true;}
function closeMenu(){if(!inGame)return;menu.classList.remove('show');bgSpin=false;syncMenu();}
el('mbtn').onclick=()=>menu.classList.contains('show')?closeMenu():openMenu();
menu.addEventListener('click',e=>{if(e.target.closest('button[data-close]'))closeMenu();});
document.addEventListener('keydown',e=>{if(e.key==='Escape')menu.classList.contains('show')?closeMenu():openMenu();});
el('mmain').onclick=()=>{inGame=false;mode='game';gameKind='pvp';beginPregame();randomBg();openMenu();};
el('qyes').onclick=()=>{try{window.close();}catch(e){}el('bye').classList.add('show');};el('qno').onclick=()=>showSec('solo');el('byeback').onclick=()=>{el('bye').classList.remove('show');showSec('solo');};
function buildMapSelect(){const h='<option value="custom">'+loc('map.custom')+'</option>'+VOLKUS.maps.map(m=>'<option value="'+m.id+'">'+loc('map.'+m.id)+'</option>').join('');for(const s of MSELS){s.innerHTML=h;s.value=CURMAP;}}buildMapSelect();
function applyMap(id){const m=VOLKUS.maps.find(x=>x.id===id);if(m){LAYOUT=JSON.parse(JSON.stringify(m.layout));OBJ=JSON.parse(JSON.stringify(m.objectives));CURMAP=m.id;}else{CURMAP='custom';try{const j=JSON.parse(localStorage.getItem(LS+'-custom'));LAYOUT=Array.isArray(j)&&j.length===VOLKUS.features.length?j:JSON.parse(JSON.stringify(VOLKUS.layout));}catch(e){LAYOUT=JSON.parse(JSON.stringify(VOLKUS.layout));}OBJ=JSON.parse(JSON.stringify(VOLKUS.objectives));}keepMap=true;selId=null;selObj=null;changed();for(const s of MSELS)s.value=CURMAP;}
for(const s of MSELS)s.onchange=()=>applyMap(s.value);
function randomBg(){const m=VOLKUS.maps[Math.floor(Math.random()*VOLKUS.maps.length)];applyMap(m.id);Object.assign(CAM,{yaw:Math.random()*6.28,pitch:0.72,dist:36,T:[15,11,0]});bgSpin=true;}
function dragWin(w){let on=false,sx=0,sy=0,ox=0,oy=0;w.addEventListener('pointerdown',e=>{if(!e.target.closest('.wh,.ch')||e.target.closest('button'))return;on=true;sx=e.clientX;sy=e.clientY;const r=w.getBoundingClientRect();ox=r.left;oy=r.top;w.style.left=ox+'px';w.style.top=oy+'px';w.style.right='auto';w.style.bottom='auto';w.setPointerCapture&&w.setPointerCapture(e.pointerId);});
w.addEventListener('pointermove',e=>{if(!on)return;w.style.left=Math.max(0,Math.min((innerWidth||1000)-80,ox+e.clientX-sx))+'px';w.style.top=Math.max(0,Math.min((innerHeight||700)-40,oy+e.clientY-sy))+'px';});const end=()=>{on=false;};w.addEventListener('pointerup',end);w.addEventListener('pointercancel',end);}
for(const w of document.querySelectorAll('.win')){dragWin(w);const c=w.querySelector('.wc');if(c)c.onclick=()=>w.classList.toggle('min');}
const lsel=el('lsel');lsel.innerHTML=Object.entries(LANGS).map(([k,v])=>'<option value="'+k+'">'+v+'</option>').join('');
function applyLoca(){document.title=loc('page.title');lsel.value=getLang();document.documentElement.lang=getLang();for(const n of document.querySelectorAll('[data-i18n]'))n.textContent=loc(n.getAttribute('data-i18n'));for(const n of document.querySelectorAll('[data-i18n-html]'))n.innerHTML=loc(n.getAttribute('data-i18n-html'));for(const n of document.querySelectorAll('[data-i18n-title]'))n.title=loc(n.getAttribute('data-i18n-title'));buildMapSelect();}
lsel.onchange=()=>{setLang(lsel.value);applyLoca();render();};applyLoca();
showSec('solo');syncMenu();randomBg();
beginPregame();

requestAnimationFrame(loop);
