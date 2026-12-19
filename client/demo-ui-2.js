function reactPanel(add,h,L){const r=S.react,p=r.player;const ban=E('div','banner');ban.style.setProperty('--c',(OWN[p]||{}).c||'#888');ban.appendChild(E('b','',loc('rx.title')));ban.appendChild(E('span','',loc('ban.player',{p,team:teamName(p)})));add(ban);add(E('p','hint',loc('gm.cp',{p,n:S.cp[p]})));
const act=ploy=>L.filter(a=>a.type==='reaction'&&a.ploy===ploy);
if(r.window==='target'||r.kind==='fightTarget'){add(E('p','hint',loc('rx.target')));for(const a of L.filter(x=>x.type==='reaction'))add(btn(rxName(a.ploy)+' → '+nm(a.target)+' ('+loc('gm.cost',{n:1})+')',()=>doApply(a),'pri'));}
else if(r.kind==='shoot'){const o=S.operatives[r.attackerId],e=r.seq[r.i],t=S.operatives[e.id],c=r.cur;add(E('p','hint',loc('rx.shoot',{a:nm(o.id),t:nm(t.id),w:o.weapons[r.weapon].name})));
if(r.window==='attack'){add(E('p','hint',loc('rx.attackDice')));add(diceRow(c.pool.rolls,c.pool.done,c.pool.hit,i=>{if(act('command-reroll').some(a=>a.die===i))doApply({type:'reaction',player:p,ploy:'command-reroll',die:i});}));rxArdent(add,act('ardent-eradication'),c.pool);}
else if(r.window==='defence'){add(E('p','hint',loc('rx.defenceDice')));add(diceRow(c.def.rolls,c.def.done,t.save,i=>{if(act('command-reroll').some(a=>a.die===i))doApply({type:'reaction',player:p,ploy:'command-reroll',die:i});}));}
else if(r.window==='damage'){add(E('p','hint',loc('rx.damage',{d:c.wmod.dmg[0]})));for(const a of act(r.ploy))add(btn(rxName(a.ploy)+' ('+loc('gm.cost',{n:1})+')',()=>doApply(a),'pri'));}}
else if(r.kind==='fight'){const f=S.fight,A=S.operatives[f.attackerId],D=S.operatives[f.defenderId];add(E('p','hint',loc('rx.fight',{a:nm(A.id),d:nm(D.id)})));
for(const[k,me]of[['a',A],['d',D]]){const x=r.pre[k];if(!x)continue;add(E('div','h',nm(me.id)));const mine=me.owner===p;add(diceRow(x.pool.rolls,x.pool.done,x.hit,mine?i=>{if(act('command-reroll').some(a=>a.die===i))doApply({type:'reaction',player:p,ploy:'command-reroll',die:i});}:null));if(mine)rxArdent(add,act('ardent-eradication'),x.pool);}}
else if(r.kind==='strike'){add(E('p','hint',loc('rx.strike',{a:nm(r.attackerId),t:nm(r.targetId),d:r.dmg})));for(const a of act(r.ploy))add(btn(rxName(a.ploy)+' ('+loc('gm.cost',{n:1})+')',()=>doApply(a),'pri'));}
const cb=document.createElement('label');cb.style.cssText='display:flex;gap:8px;align-items:center;font-size:13px;color:var(--dim)';const ck=document.createElement('input');ck.type='checkbox';ck.checked=!!autoReact[p];ck.onchange=()=>{autoReact[p]=ck.checked;};cb.appendChild(ck);cb.appendChild(E('span','',loc('rx.auto')));
add(btn(loc('rx.pass'),()=>{rxSel=[];doApply({type:'passReaction',player:p});},'ghost'));add(cb);}
function rxArdent(add,list,pool){if(!list.length)return;add(E('p','hint',loc('rx.ardent')));const sel=rxSel;add(diceRow(pool.rolls,pool.done,pool.hit,i=>{const k=sel.indexOf(i);if(k>=0)sel.splice(k,1);else sel.push(i);render();},sel));
const b=btn(rxName('ardent-eradication')+' ('+sel.length+') · '+loc('gm.cost',{n:1}),()=>{const dice=sel.slice();rxSel=[];doApply({type:'reaction',player:S.react.player,ploy:'ardent-eradication',dice});},'pri');if(!sel.length){b.disabled=true;b.style.opacity=0.4;}add(b);}
function autoPassReactions(){let g=0;while(S.react&&autoReact[S.react.player]&&g++<30){const a=S.react;try{const r=applyAction(S,{type:'passReaction',player:a.player},geo);S=r.state;syncGeo();absorb(r.events,snap(),performance.now());npoTurn();}catch(e){break;}}}
function ployButtons(add,h,L){const ps=L.filter(a=>a.type==='ploy');if(!ps.length)return;h(loc('ff.title'));for(const a of ps){if(a.ploy==='animate-obelisk-nodes')add(btn(rxName(a.ploy)+' · '+loc('gm.cost',{n:1}),()=>{const old=S.nodes[a.player];nodeMode={p:a.player,pts:old.map(n=>({...n})),orig:old.map(n=>({...n})),sel:null,animate:true};render();}));
else add(btn(rxName(a.ploy)+': '+(a.replace?rxName(a.replace)+' → ':'')+rxName(a.use)+' · '+loc('gm.cost',{n:a.replace?1:2}),()=>doApply(a)));}}

let nodeMode=null,pendOrator=null;
function activeFx(add,h){const lines=[];for(const p of S.order){const g=S.gam&&S.gam.ploys[p]||[];for(const id of g)lines.push(p+': '+loc('ploy.'+id));if(S.sermon&&S.sermon[p])lines.push(p+': '+loc('gm.sermon',{id:S.sermon[p]}));if(S.nodes&&S.nodes[p])lines.push(p+': '+loc('gm.matrix',{n:plSegs(S,p).length}));}
if(!lines.length)return;h(loc('gm.active'));const box=E('div','hint');lines.forEach(t=>box.appendChild(E('div','',t)));add(box);}
function gambitPanel(add,h,L){const p=S.turn;h(loc('gm.title'));add(E('p','hint',loc('gm.hint')));add(E('p','hint',loc('gm.cp',{p,n:S.cp[p]})));
if(nodeMode){nodePanel(add,h);return;}
if(pendOrator){add(E('p','hint',loc('gm.pickOrator')));for(const a of pendOrator)add(btn(nm(a.orator),()=>{pendOrator=null;doApply(a);}));add(btn(loc('gm.cancel'),()=>{pendOrator=null;render();},'ghost'));return;}
for(const g of gambitCatalog(S,p)){const b=btn(loc('ploy.'+g.id)+' · '+(g.cost?loc('gm.cost',{n:g.cost}):loc('gm.free')),()=>chooseGambit(g,L),g.ok?'':'ghost');if(!g.ok){b.disabled=true;b.style.opacity=0.45;}add(b);
const t=E('div','hint',loc('ploy.'+g.id+'.d')+(g.reason?' ['+loc('ploy.r.'+g.reason)+']':''));t.style.fontSize='12px';t.style.margin='0 0 4px 6px';add(t);}
add(btn(loc('btn.passGambit',{p}),()=>doApply({type:'passGambit',player:p}),'pri'));}

function nodePanel(add,h){const p=nodeMode.p,mv=!!nodeMode.orig,an=!!nodeMode.animate;h(loc(an?'ploy.animate-obelisk-nodes':'gm.title'));add(E('p','hint',mv?loc('gm.nodes.move')+(an?' (6″)':''):loc('gm.nodes.place',{n:nodeMode.pts.length})));
const ok=nodeMode.pts.length===3,b=btn(loc('gm.confirm'),()=>{const pts=nodeMode.pts;doApply(an?{type:'ploy',player:p,ploy:'animate-obelisk-nodes',nodes:pts}:{type:'useGambit',player:p,gambit:'obelisk-node-matrix',nodes:pts});if(!msg)nodeMode=null;render();},'pri');if(!ok){b.disabled=true;b.style.opacity=0.4;}add(b);
if(!mv&&nodeMode.pts.length)add(btn(loc('gm.undoNode'),()=>{nodeMode.pts.pop();render();},'ghost'));add(btn(loc('gm.cancel'),()=>{nodeMode=null;render();},'ghost'));}
function chooseGambit(g,L){const p=S.turn;if(g.id==='ministorum-sermon'){const c=L.filter(a=>a.gambit===g.id);if(c.length===1)doApply(c[0]);else{pendOrator=c;render();}}
else if(g.id==='obelisk-node-matrix'){const old=S.nodes&&S.nodes[p];nodeMode={p,pts:old?old.map(n=>({...n})):[],orig:old?old.map(n=>({...n})):null,sel:null};render();}
else doApply({type:'useGambit',player:p,gambit:g.id});}
function nodeTap(q){const nm_=nodeMode,x=Math.round(q[0]*10)/10,y=Math.round(q[1]*10)/10;
if(!nm_.orig){if(nm_.pts.length>=3)return;const v=plCheckNodes(S,nm_.p,[{x,y},{x,y},{x,y}],geo);if(!v.ok){msg=loc('err.prefix',{m:locErr(v.reason)});render();return;}nm_.pts.push({x,y});msg='';render();return;}
if(nm_.sel===null){let bi=-1,bd=1.6;nm_.pts.forEach((n,i)=>{const d=Math.hypot(n.x-q[0],n.y-q[1]);if(d<bd){bd=d;bi=i;}});if(bi>=0)nm_.sel=bi;render();return;}
const i=nm_.sel,o=nm_.orig[i];let dx=x-o.x,dy=y-o.y;const d=Math.hypot(dx,dy);if(!nm_.animate&&d>3){dx*=3/d;dy*=3/d;}const np=nm_.pts.map(n=>({...n}));np[i]={x:Math.round((o.x+dx)*10)/10,y:Math.round((o.y+dy)*10)/10};const v=nm_.animate?plCheckAnimate(S,nm_.p,np,geo):plCheckNodes(S,nm_.p,np,geo);if(!v.ok){msg=loc('err.prefix',{m:locErr(v.reason)});nm_.sel=null;render();return;}nm_.pts=np;nm_.sel=null;msg='';render();}
function drawGambitFx(B){if(!S.gam)return;const line=(a,b,col,w,dash)=>{const p1=proj([a.x,a.y,0.45],B),p2=proj([b.x,b.y,0.45],B);cx.save();cx.strokeStyle=col;cx.lineWidth=w;if(dash)cx.setLineDash(dash);cx.beginPath();cx.moveTo(p1[0],p1[1]);cx.lineTo(p2[0],p2[1]);cx.stroke();cx.restore();};
const ring=(x,y,r,col,w,dash,z)=>{const pts=ringPts(x,y,r,B,z||0.07);cx.save();cx.strokeStyle=col;cx.lineWidth=w;if(dash)cx.setLineDash(dash);cx.beginPath();pts.forEach((q,i)=>{if(i)cx.lineTo(q[0],q[1]);else cx.moveTo(q[0],q[1]);});cx.stroke();cx.restore();};
for(const p of S.order){const nodes=(nodeMode&&nodeMode.p===p)?nodeMode.pts:(S.nodes&&S.nodes[p])||[];if(!nodes.length)continue;
const fake={...S,nodes:{[p]:nodes}};for(const[a,b]of plSegs(fake,p))line(a,b,'#5ff0ff',3);nodes.forEach((n,i)=>{ring(n.x,n.y,0.39,(nodeMode&&nodeMode.sel===i)?'#fff':'#5ff0ff',3,null,0.3);const q=proj([n.x,n.y,0.6],B);cx.fillStyle='#5ff0ff';cx.font='bold 12px sans-serif';cx.textAlign='center';cx.fillText('◆',q[0],q[1]);});}
if(S.sermon)for(const p of Object.keys(S.sermon)){const or=S.operatives[S.sermon[p]];if(!or||or.removed||or.placed===false)continue;const r=(or.typeId==='confessor'?6:3)+or.baseMm/2/25.4;ring(or.pos.x,or.pos.y,r,'rgba(232,195,74,0.8)',2,[6,6]);ring(or.pos.x,or.pos.y,or.baseMm/2/25.4+0.2,'#e8c34a',3);}}


let eqSel=null,eqRot=0,edrag=false,egh=null,smokeMode=null;
const EQC={ammo:[90,170,230],mine:[210,60,60],'light-barricade':[165,145,100],'heavy-barricade':[120,120,135]};
function eqGhost(q){const it=eqPending(S,S.deploy.cur).find(i=>i.id===eqSel);if(!it)return null;const v=eqCheck(S,S.deploy.cur,it.type,q[0],q[1],eqRot,geo);return{x:q[0],y:q[1],type:it.type,rot:eqRot,ok:v.ok,reason:v.ok?null:locErr(v.reason)};}
function eqDrawShape(B,type,x,y,rot){return(type==='ammo'||type==='mine')?ringPts(x,y,0.39,B,0.12):[...eqPoly(EQ_PIECES[type],x,y,rot),eqPoly(EQ_PIECES[type],x,y,rot)[0]].map(p=>proj([p[0],p[1],0.12],B));}
function drawEq(B){if(!S.eq)return;const lab=(x,y,t)=>{const q=proj([x,y,0.9],B);cx.font='bold 11px sans-serif';cx.textAlign='center';cx.lineWidth=3;cx.strokeStyle='#000';cx.strokeText(t,q[0],q[1]);cx.fillStyle='#fff';cx.fillText(t,q[0],q[1]);};
for(const m of S.eq.markers){prism(circ(m.x,m.y,0.39,12),0,0.12,EQC[m.type],B);}
for(const m of S.eq.smokes){prism(circ(m.x,m.y,1,20),0,1.6,[200,200,215],B);}}
function drawEqLabels(B){if(!S.eq)return;const lab=(x,y,t,c)=>{const q=proj([x,y,0.9],B);cx.font='bold 11px sans-serif';cx.textAlign='center';cx.lineWidth=3;cx.strokeStyle='#000';cx.strokeText(t,q[0],q[1]);cx.fillStyle=c||'#fff';cx.fillText(t,q[0],q[1]);};
for(const m of S.eq.markers)lab(m.x,m.y,loc('eqi.'+m.type),(OWN[m.owner]||{}).c);for(const m of S.eq.smokes)lab(m.x,m.y,'smoke'+(m.left!==null?' '+m.left:''),'#ddd');
for(const t of S.eq.terrain){const c=t.poly.reduce((a,p)=>[a[0]+p[0]/4,a[1]+p[1]/4],[0,0]);lab(c[0],c[1],loc('eqi.'+t.featureType),(OWN[t.owner]||{}).c);}
if(edrag&&egh){const pts=eqDrawShape(B,egh.type,egh.x,egh.y,egh.rot);cx.beginPath();pts.forEach((q,i)=>{if(i)cx.lineTo(q[0],q[1]);else cx.moveTo(q[0],q[1]);});cx.closePath();cx.fillStyle=egh.ok?'rgba(100,255,100,0.35)':'rgba(255,80,80,0.35)';cx.fill();cx.strokeStyle=egh.ok?'#6f6':'#f55';cx.lineWidth=2;cx.stroke();if(!egh.ok&&egh.reason)lab(egh.x,egh.y,egh.reason,'#faa');}}
function equipPanel(add,h,L){const d=S.deploy,cur=d.cur,items=eqPending(S,cur);h(loc('eqp.title'));add(E('p','hint',loc('eqp.hint',{p:cur,n:items.length})));
if(!items.some(i=>i.id===eqSel))eqSel=items.length?items[0].id:null;
const row=E('div','row');for(const it of items){const b=btn(loc('eqi.'+it.type),()=>{eqSel=it.id;render();},it.id===eqSel?'pri':'');b.style.fontSize='14px';row.appendChild(b);}add(row);
const sel=items.find(i=>i.id===eqSel);if(sel&&!(sel.type==='ammo'||sel.type==='mine'))add(btn(loc('eqp.rotate')+' ('+eqRot+'°)',()=>{eqRot=(eqRot+45)%180;render();},'ghost'));
if(sel)add(btn(loc('eqp.skip'),()=>doApply({type:'skipItem',player:cur,item:sel.id}),'ghost'));if(undoStack.length)add(btn(loc('btn.undoDeploy'),undoMove,'ghost'));}

let ddrag=null,dgh=null;
function zoneOwner(name){const a=PG&&PG.assign?PG.assign:(S.deploy&&S.deploy.assign);if(!a)return null;return Object.keys(a).find(p=>a[p]===name)||null;}
function drawZones(B){if(mode==='models'||!S.deploy)return;const Z=S.deploy.zones,pick=S.phase==='deploy'&&S.deploy.step==='zone';
for(const[name,z]of Object.entries(Z)){const pts=[[z.x0,z.y0],[z.x1,z.y0],[z.x1,z.y1],[z.x0,z.y1],[z.x0,z.y0]],o=zoneOwner(name),col=o?(OWN[o]||{}).c:'#f47d44';
cx.save();cx.strokeStyle=pick?'#f47d44':col||'#ccc';cx.lineWidth=pick?3:2;cx.setLineDash([8,6]);cx.beginPath();pts.forEach((p,i)=>{const q=proj([p[0],p[1],0.06],B);if(i)cx.lineTo(q[0],q[1]);else cx.moveTo(q[0],q[1]);});cx.stroke();cx.restore();
const q=proj([(z.x0+z.x1)/2,1.4,0.1],B);cx.font='bold 13px sans-serif';cx.textAlign='center';cx.lineWidth=3;cx.strokeStyle='#000';const t=o?loc('dz.owner',{p:o}):loc('dz.label');cx.strokeText(t,q[0],q[1]);cx.fillStyle=col||'#eee';cx.fillText(t,q[0],q[1]);}}
function deployCheck(o,q){const z=S.deploy.zones[S.deploy.assign[o.owner]],r=o.baseMm/2/25.4,x=Math.min(z.x1-r,Math.max(z.x0+r,q[0])),y=Math.min(z.y1-r,Math.max(z.y0+r,q[1])),v=geo.validateDeploy(S,o.id,x,y);return{x,y,ok:v.ok,reason:v.ok?null:locErr(v.reason)};}
function drawDeployGhost(B){if(!dgh||!ddrag)return;const o=S.operatives[ddrag.id];if(!o)return;const r=o.baseMm/2/25.4,pts=ringPts(dgh.x,dgh.y,r,B);cx.beginPath();pts.forEach((q,i)=>{if(i)cx.lineTo(q[0],q[1]);else cx.moveTo(q[0],q[1]);});cx.fillStyle=dgh.ok?'rgba(100,255,100,0.3)':'rgba(255,80,80,0.3)';cx.fill();cx.strokeStyle=dgh.ok?'#6f6':'#f55';cx.lineWidth=2;cx.stroke();
if(!dgh.ok&&dgh.reason){const q=proj([dgh.x,dgh.y,0.9],B);cx.font='bold 13px sans-serif';cx.textAlign='center';cx.lineWidth=3;cx.strokeStyle='#000';cx.strokeText(dgh.reason,q[0],q[1]);cx.fillStyle='#faa';cx.fillText(dgh.reason,q[0],q[1]);}}
function zoneSpots(z,r,n){const bl=geo.terrain.filter(blocksMove),out=[];for(let i=0;i<n;i++){const ty=r+(22-2*r)*(i+0.5)/n,tx=(z.x0+z.x1)/2;let best=null;
for(let x=z.x0+r;x<=z.x1-r+1e-6;x+=0.5)for(let y=r;y<=22-r+1e-6;y+=0.5){if(!bl.every(t=>!inPoly([x,y],t.poly)&&ptPoly([x,y],t.poly)>=r+0.35))continue;if(out.some(c=>Math.hypot(c[0]-x,c[1]-y)<2.2))continue;const d=Math.hypot(x-tx,(y-ty)*0.7);if(!best||d<best[0])best=[d,x,y];}
if(best)out.push([best[1],best[2]]);}return out;}
function autoDeploy(all){const d=S.deploy;if(S.phase!=='deploy'||d.step!=='place')return;const start=d.cur,cache={};let guard=40;
while(guard-->0&&S.phase==='deploy'&&S.deploy.step==='place'&&(all||S.deploy.cur===start)){const p=S.deploy.cur,o=Object.values(S.operatives).find(q=>q.owner===p&&q.placed===false&&!q.removed);if(!o)break;
const z=S.deploy.zones[S.deploy.assign[p]];const key=p+':'+o.baseMm;cache[key]=cache[key]||zoneSpots(z,o.baseMm/2/25.4,Object.values(S.operatives).filter(q=>q.owner===p).length);
const spot=cache[key].find(([x,y])=>geo.validateDeploy(S,o.id,x,y).ok);if(!spot){msg=loc('err.prefix',{m:locErr('outside drop zone')});break;}doApply({type:'deploy',operativeId:o.id,player:p,x:spot[0],y:spot[1]});if(msg)break;}}
function deployPanel(add,h,L){const d=S.deploy,E_=E;if(d.step==='equip'){equipPanel(add,h,L);return;}
if(d.step==='zone'){const J=!!S.joint;h(loc('dz.label'));add(E_('p','hint',J?loc('dz.pick.joint'):loc('dz.pick',{p:S.initiative,a:(S.initRoll||[])[0],b:(S.initRoll||[])[1]})));
for(const a of L){const b=btn(loc('dz.'+a.zone)+' – '+loc('dz.'+a.zone+'.s'),()=>doApply(a),'pri');add(b);}return;}
const cur=d.cur,mine=Object.values(S.operatives).filter(o=>o.owner===cur&&o.placed===false&&!o.removed);
if(!selOp||!S.operatives[selOp]||S.operatives[selOp].placed!==false||S.operatives[selOp].owner!==cur)selOp=mine.length?mine[0].id:null;
h(loc('ban.deploy'));add(E_('p','hint',loc('dp.hint',{p:cur,k:Math.max(0,d.size-d.inChunk),n:d.size,t:d.left[cur]})));add(E_('p','hint',loc('dp.how')));
const row=E_('div','row');for(const o of mine){const b=btn(o.id+' '+o.name,()=>{selOp=o.id;render();},o.id===selOp?'pri':'');b.style.fontSize='14px';row.appendChild(b);}add(row);
add(btn(loc('dp.autoMine'),()=>autoDeploy(false)));add(btn(loc('dp.autoAll'),()=>autoDeploy(true)));if(undoStack.length)add(btn(loc('btn.undoDeploy'),undoMove,'ghost'));}


function pgErr(m){m=String(m);if(m.startsWith('marker ')){const[k,o]=m.slice(7).split(' ');const why={edge:loc('ed.obj.edge'),'not-on-centreline':loc('ed.obj.centre'),territory:loc('ed.obj.territory'),'too-close':loc('ed.obj.close',{x:o||''}),'in-terrain':loc('ed.obj.terrain',{x:o||''})}[k]||k;return loc('pg.err.marker',{why});}if(m==='territory')return loc('pg.err.marker',{why:loc('pg.err.territory')});return m;}
function pgDo(a){try{PG=pgAct(PG,a,pgCtx());msg='';}catch(err){msg=loc('err.prefix',{m:pgErr(err.message)});}if(!PG.solo)pgUnlocked=null;if(PG.step==='zone'&&PG.solo&&PG.initiative==='N'){PG=pgAct(PG,{type:'selectZone',zone:'right'},pgCtx());}render();}
const pgCtx=()=>({teams:TEAMDEFS,zones:zonesNow(),terrain:TERRAIN});
function beginPregame(){mdrag=null;ddrag=null;dgh=null;undoStack=[];selOp=null;const J=gameKind==='joint';PG=createPregame({seed:(Date.now()%1000000)|0,mode:J?'joint':'pvp',fixedMarkers:J?(JM===2?JSON.parse(JSON.stringify(OBJ)):[]):(CURMAP!=='custom'?JSON.parse(JSON.stringify(OBJ)):null)});pgDraft={};pgDraftEq={};pgUnlocked=null;S=shellGame();syncGeo();log=[];msg='';anim={};fx=[];render();}
function launchGame(){const ctx=pgCtx(),a=pregameToGame(PG,ctx),J=gameKind==='joint';TEAMS_OF={A:PG.teams.A,B:PG.teams.B,N:'N'};let s;
if(J){const rng=createRng(PG.rng^0x5bd1e995),npos=composeNpos(rng,JM===3?77:90).map((c,i)=>buildNpo(c,i,c==='trooper-marksman'&&rng.d6()<=2));
s=createGame({seed:a.seed+1,players:a.players,operatives:[...a.operatives,...npos],turningPoints:99,firstInitiative:a.firstInitiative,startCp:a.startCp,equipment:a.equipment,teams:a.teams,reactions:el('rxon').checked!==false,joint:{mission:JM,markers:JM===2?JSON.parse(JSON.stringify(OBJ)):[],reinforceMarkers:JM===1?[]:[{id:'r1',x:26,y:5},{id:'r2',x:26,y:17}],zones:{A:{x0:0,x1:8},N:{x0:22,x1:30}}},deploy:a.deploy});
placeNpos(s,geo,{x0:22,x1:30},npos.map(o=>o.id));}
else s=createGame({seed:a.seed,players:a.players,operatives:a.operatives,turningPoints:4,firstInitiative:a.firstInitiative,startCp:a.startCp,equipment:a.equipment,teams:a.teams,reactions:el('rxon').checked!==false,mission:a.mission,deploy:a.deploy});
log=[{t:'initRoll',a:PG.roll[0],b:PG.roll[1],w:PG.initiative,pl:PG.players}];if(!J){log.push({t:'crit',n:PG.crit});log.push({t:'selectZone',player:PG.initiative,zone:PG.assign[PG.initiative]});}PG=null;S=s;syncGeo();selOp=null;msg='';npoTurn();render();}
function teamOps(team){return team.operatives;}
const optLabels=(team,t)=>(optionsOf(team,t)||[]).map(o=>o.map(x=>x[0].toUpperCase()+x.slice(1)).join(', '));
const opName=(team,t)=>team.operatives.find(o=>o.id===t).name.replace(/^(Sanctifier|Canoptek Macrocyte|Canoptek) /,'');
function rosterProblems(team,r){return validateRoster(team,r).map(p=>{const t=p.type?opName(team,p.type):'';return p.kind==='limit'?loc('pg.err.limit.'+p.id):loc('pg.err.'+p.kind,{t,have:p.have,need:p.need,max:p.max});});}
function rosterLines(team,r){const out=[],used={};for(const e of r){const t=opName(team,e.type),o=optLabels(team,e.type)[e.option];out.push(t+(o?' ('+o+')':''));}return out;}
function equipLabel(e){return loc('eq.'+e.id)+(e.sub&&e.sub.length?' ('+e.sub.map(x=>loc('eq.sub.'+x)).join(', ')+')':'');}
function pgPass(add,p){const box=E('div','card');box.style.setProperty('--tc',(OWN[p]||{}).c||'#888');const ch=E('div','ch');ch.appendChild(E('span','nm',loc('pg.secret',{p})));box.appendChild(ch);const m=E('div','meta',loc('pg.pass',{p,team:loc('team.'+PG.teams[p])}));m.style.fontSize='15px';m.style.fontFamily='var(--body)';box.appendChild(m);add(box);add(btn(loc('pg.iam',{p}),()=>{pgUnlocked=p;render();},'pri'));}
function rosterEditor(add,h,p){const team=TEAMDEFS[PG.teams[p]],s=team.selection,draft=pgDraft[p]=pgDraft[p]||autoRoster(team);
const card=E('div','card');card.style.setProperty('--tc',(OWN[p]||{}).c||'#888');const ch=E('div','ch');ch.appendChild(E('span','nm',loc('pg.secret',{p})));ch.appendChild(E('span','id',loc('team.'+PG.teams[p])));card.appendChild(ch);add(card);
h(loc('pg.fixed'));add(E('p','hint',s.fixed.map(t=>opName(team,t)).join(', ')));
const rowOf=(label,items,type,canAdd,canDel)=>{const w=E('div','row');w.style.alignItems='center';const l=E('span','',label);l.style.minWidth='9em';l.style.fontFamily='var(--hd)';l.style.fontSize='16px';w.appendChild(l);
if(canDel!==null){const m=btn('−',()=>{const idx=draft.map((e,i)=>e.type===type?i:-1).filter(i=>i>=0).pop();if(idx!==undefined)draft.splice(idx,1);render();});m.style.width='auto';w.appendChild(m);w.appendChild(E('b','',String(items.length)));const pl=btn('+',()=>{const g=groupsOf(team,type),has=optionsOf(team,type);let option;if(has){option=0;if(g){const free=g.find(arr=>!draft.some(e=>e.type===type&&arr.includes(e.option)));option=free?free[0]:0;}}draft.push(has?{type,option}:{type});render();});pl.style.width='auto';w.appendChild(pl);}
for(const e of items){const labs=optLabels(team,type);if(labs.length){const sel=document.createElement('select');sel.style.width='auto';labs.forEach((t,i)=>{const o=document.createElement('option');o.value=i;o.textContent=t;sel.appendChild(o);});sel.value=e.option;sel.onchange=()=>{e.option=+sel.value;render();};w.appendChild(sel);}}
add(w);};
if(s.pick){const picked=draft.filter(e=>!s.fixed.includes(e.type)&&!(s.counts&&s.counts[e.type]!==undefined)).length;h(loc('pg.pick',{have:picked,need:s.pick.count}));for(const t of s.pick.from)rowOf(opName(team,t),draft.filter(e=>e.type===t),t,true,true);}
if(s.counts){for(const t of Object.keys(s.counts))rowOf(opName(team,t),draft.filter(e=>e.type===t),t,false,null);}
const probs=rosterProblems(team,draft);for(const t of probs)add(E('div','err',t));
add(btn(loc('pg.auto'),()=>{pgDraft[p]=autoRoster(team);render();},'ghost'));
const ok=btn(loc('pg.confirmRoster'),()=>pgDo({type:'setRoster',player:p,roster:draft}),'pri');if(probs.length){ok.disabled=true;ok.style.opacity=0.4;}add(ok);}
function equipEditor(add,h,p){const team=TEAMDEFS[PG.teams[p]],draft=pgDraftEq[p]=pgDraftEq[p]||[];
const card=E('div','card');card.style.setProperty('--tc',(OWN[p]||{}).c||'#888');const ch=E('div','ch');ch.appendChild(E('span','nm',loc('pg.secret',{p})));ch.appendChild(E('span','id',loc('team.'+PG.teams[p])));card.appendChild(ch);add(card);
h(loc('pg.equip.title',{n:draft.length}));add(E('p','hint',loc('pg.equip.hint')));
const all=[...EQUIP_UNIVERSAL,...(team.equipment||[]).map(id=>({id}))];
for(const def of all){const sel=draft.find(e=>e.id===def.id);const b=btn((sel?'✓ ':'')+loc('eq.'+def.id),()=>{if(sel)draft.splice(draft.indexOf(sel),1);else draft.push({id:def.id,sub:def.sub?[def.sub.opts[0],def.sub.opts[0]]:undefined});render();},sel?'pri':'');b.style.fontSize='15px';add(b);
const d=E('div','hint',loc('eq.'+def.id+'.d')+(EQ_IMPL.includes(def.id)?'':' ['+loc('pg.equip.todo')+']'));d.style.margin='0 0 4px 6px';d.style.fontSize='12px';add(d);
if(sel&&def.sub){const row=E('div','row');for(let k=0;k<def.sub.n;k++){const s2=document.createElement('select');s2.style.width='auto';def.sub.opts.forEach(o=>{const op=document.createElement('option');op.value=o;op.textContent=loc('eq.sub.'+o);s2.appendChild(op);});s2.value=sel.sub[k];s2.onchange=()=>{sel.sub[k]=s2.value;render();};row.appendChild(s2);}add(row);}}
const probs=validateEquipment(team,draft).map(x=>loc(x.kind==='tooMany'?'pg.err.eq.tooMany':'pg.err.eq.'+x.kind,{id:x.id?loc('eq.'+x.id):''}));for(const t of probs)add(E('div','err',t));
add(E('p','hint',loc('pg.equip.note')));
const ok=btn(loc('pg.confirmEquip'),()=>pgDo({type:'setEquipment',player:p,picks:draft}),'pri');if(probs.length){ok.disabled=true;ok.style.opacity=0.4;}add(ok);}
function revealPanel(add,h,equip){for(const p of PG.human){const team=TEAMDEFS[PG.teams[p]],card=E('div','card');card.style.setProperty('--tc',(OWN[p]||{}).c||'#888');const ch=E('div','ch');ch.appendChild(E('span','nm',loc('team.'+PG.teams[p])));ch.appendChild(E('span','id',p));card.appendChild(ch);
const lines=equip?(PG.equipment[p]||[]).map(equipLabel):rosterLines(team,PG.rosters[p]);const body=E('div','meta');body.style.display='block';body.style.fontFamily='var(--body)';body.style.fontSize='13px';body.style.color='var(--text)';body.innerHTML='';lines.forEach(t=>body.appendChild(E('div','',t)));if(!lines.length)body.appendChild(E('div','',loc('pg.none')));card.appendChild(body);add(card);}
if(equip)add(E('p','hint',loc('pg.equip.note')));}
function renderPregame(P,add,h){const ban=E('div','banner');ban.style.setProperty('--c','#f47d44');ban.appendChild(E('b','',loc('pg.title')));ban.appendChild(E('span','',loc('pg.s.'+PG.step)));add(ban);
const pl=p=>loc('chip.turn',{p}).replace(/^[^ ]+: ?/,'');
switch(PG.step){
case'teams':{for(const p of PG.human){h(loc('pg.team',{p}));for(const id of Object.keys(TEAMDEFS)){const t=TEAMDEFS[id],b=btn(loc('team.'+id),()=>pgDo({type:'setTeam',player:p,team:id}),PG.teams[p]===id?'pri':'');add(b);if(PG.teams[p]===id){const n=(t.selection.fixed.length+(t.selection.pick?t.selection.pick.count:0)+(t.selection.counts?Object.values(t.selection.counts).reduce((a,c)=>a+c,0):0));add(E('p','hint',loc('pg.arch',{a:t.archetypes.join(', '),n})));}}}
add(E('p','hint',loc('pg.ploys')));if(PG.human.every(p=>PG.teams[p]))add(btn(loc('pg.continue'),()=>pgDo({type:'confirmTeams'}),'pri'));break;}
case'roll':add(E('p','hint',loc('pg.rollHint')));add(btn(loc('pg.roll'),()=>pgDo({type:'roll'}),'pri'));break;
case'decide':add(E('p','hint',loc('pg.rolled',{a:PG.roll[0],b:PG.roll[1],w:PG.winner})));add(E('p','hint',loc('pg.decide',{p:PG.winner,a:PG.roll[0],b:PG.roll[1]})));add(btn(loc('pg.takeInit'),()=>pgDo({type:'decide',holder:PG.winner}),'pri'));add(btn(loc('pg.giveInit'),()=>pgDo({type:'decide',holder:PG.players.find(x=>x!==PG.winner)})));break;
case'objectives':{const plan=markerPlan(PG)[PG.markers.length];add(E('p','hint',loc('pg.rolled',{a:PG.roll[0],b:PG.roll[1],w:PG.winner})+' '+loc('log.initRoll',{pa:PG.players[0],pb:PG.players[1],a:PG.roll[0],b:PG.roll[1],w:PG.initiative})));add(E('p','hint',loc(PG.markers.length===0?'pg.marker.centre':PG.markers.length===1?'pg.marker.own':'pg.marker.other',{p:plan.player})));break;}
case'crit':add(E('p','hint',loc('pg.critHint',{p:PG.initiative})));add(btn(loc('pg.critRoll'),()=>pgDo({type:'rollCrit'}),'pri'));break;
case'zone':{if(PG.crit)add(E('p','hint',loc('pg.critIs',{n:loc('crit.'+PG.crit)})));add(E('p','hint',loc('pg.zoneHint',{p:PG.initiative})));for(const z of Object.keys(zonesNow()))add(btn(loc('dz.'+z)+' – '+loc('dz.'+z+'.s'),()=>pgDo({type:'selectZone',zone:z}),'pri'));break;}
case'roster':case'equip':{const p=PG.cur;if(!PG.solo&&pgUnlocked!==p){pgPass(add,p);break;}if(PG.step==='roster')rosterEditor(add,h,p);else equipEditor(add,h,p);break;}
case'revealRoster':add(E('p','hint',loc('pg.reveal')));revealPanel(add,h,false);add(btn(loc('pg.continue'),()=>pgDo({type:'ack'}),'pri'));break;
case'revealEquip':add(E('p','hint',loc('pg.revealEquip')));revealPanel(add,h,true);add(btn(loc('pg.continue'),()=>pgDo({type:'ack'}),'pri'));break;
case'ready':add(E('p','hint',loc('pg.ready.hint')));add(btn(loc('pg.start'),launchGame,'pri'));break;}
const lg=el('log');lg.textContent='';}

const OWN={A:{n:'Sanctifiers',c:'#e8c34a'},B:{n:'Canoptek Circle',c:'#4ac27a'},N:{n:'Nemesis (NPO)',c:'#d9534f'}};
const E=(tag,cls,txt)=>{const d=document.createElement(tag);if(cls)d.className=cls;if(txt!==undefined)d.textContent=txt;return d;};
let lastMsg='',toastT=0;
function toast(t){const d=el('toast');d.textContent=t;d.className='show';clearTimeout(toastT);toastT=setTimeout(()=>{d.className='';},4500);}
function chips(){const c=el('chips');c.innerHTML='';const add=(t,cls,col)=>{const s=E('span','chip '+(cls||''),t);if(col)s.style.setProperty('--c',col);c.appendChild(s);};
if(mode!=='game'){add((()=>{try{return mode==='editor'?loc('chip.editor'):opMode?T2('MODELY OPERATIVCŮ','OPERATIVE MODELS'):loc('chip.models');}catch(e){return loc('chip.models');}})());return;}
if(PG){add(loc('pg.title'));add(loc('pg.s.'+PG.step));if(PG.initiative)add(loc('chip.turn',{p:PG.initiative}),'who',(OWN[PG.initiative]||{}).c);return;}
if(S.phase==='deploy')add(loc('chip.deploy'));else{add(loc('chip.tp',{a:S.tp,b:S.maxTp}));add(loc(S.phase==='strategy'?'chip.strategy':S.phase==='firefight'?'chip.firefight':'chip.ended'));}
if(S.phase!=='ended'){const p=S.phase==='deploy'?(S.deploy.step==='zone'?S.initiative:S.deploy.cur):S.phase==='strategy'?S.turn:S.active;if(p)add(loc('chip.turn',{p}),'who',(OWN[p]||{}).c);}
const M=S.mission,J=S.joint;
add(loc('chip.cp',{v:Object.entries(S.cp).map(([k,v])=>k+' '+v).join(' · ')}));
if(J){const np=Object.values(S.operatives).filter(o=>o.owner==='N');add(loc('chip.joint',{name:loc('joint.'+J.mission)}));add(loc('chip.npo',{a:np.filter(o=>!o.removed).length,b:np.length}));add(loc('chip.escaped',{a:J.escaped,b:J.startPlayerOps}));if(J.mission===2)add(loc('chip.sab',{a:Object.keys(J.sabotaged).length,b:J.markers.length}));}
else if(M){add(loc('chip.crit',{n:M.critOp,name:loc('crit.'+M.critOp)}));add(loc('chip.vp',{a:M.vp.A,b:M.vp.B}),'',OWN.A.c);add(loc('chip.grade',{a:M.grade.A,b:M.grade.B}));}}
function render(){renderMain();renderCards();}