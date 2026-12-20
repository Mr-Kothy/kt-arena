
const _fmt=fmt;fmt=function(e){const n=id=>nm(id);switch(e.t){
case'blazeToken':return loc('log.blazeToken',{n:n(e.operativeId)});
case'blazeDamage':return loc('log.blazeDamage',{n:n(e.operativeId),d:e.damage});
case'blazeRoll':return loc('log.blazeRoll',{n:n(e.operativeId),r:e.roll,ok:e.ok?'\u2713':'\u2717'});
case'blazeRemove':return loc('log.blazeRemove',{n:n(e.operativeId)});
case'dousedTest':return loc('log.dousedTest',{n:n(e.operativeId),r:e.roll,ok:e.ok?'\u2713':'\u2717'});}return _fmt(e);};
const _lbl=lbl;lbl=function(a){return a.kind==='sanctificationOrb'?loc('act.sanctificationOrb')+' \u2192 '+nm(a.target):_lbl(a);};
const _pb=ployButtons;ployButtons=function(add,h,L){_pb(add,h,L.filter(a=>a.ploy!=='matrix-manipulator'));for(const a of L.filter(a=>a.ploy==='matrix-manipulator'))add(btn(rxName(a.ploy),()=>doApply(a)));};
const _ce=cardEl;cardEl=function(o){const c=_ce(o),m=c.querySelector('.meta'),ab=c.querySelector('.stats b');if(ab)ab.textContent=o.apl+(o.aplBonus||0)-(o.stun?1:0)-(o.aplPen||0);const on=x=>!!x&&Object.values(x).some(Boolean);if(m){if(on(o.blaze))m.appendChild(E('span','tag',loc('tag.blaze')));if(on(o.doused))m.appendChild(E('span','tag',loc('tag.doused')));}return c;};
const _rp=reactPanel;reactPanel=function(add,h,L){const r=S.react;if(r.kind!=='redeem')return _rp(add,h,L);const p=r.player;
const ban=E('div','banner');ban.style.setProperty('--c',(OWN[p]||{}).c||'#888');ban.appendChild(E('b','',loc('rx.title')));ban.appendChild(E('span','',loc('ban.player',{p,team:teamName(p)})));add(ban);
add(E('p','hint',loc('gm.cp',{p,n:S.cp[p]})));add(E('p','hint',loc('rx.redeem',{n:nm(r.opId),k:r.targets.map(nm).join(', ')})));
for(const a of L.filter(x=>x.type==='reaction'))add(btn(rxName(a.ploy)+' ('+loc('gm.cost',{n:1})+')',()=>doApply(a),'pri'));
add(btn(loc('rx.pass'),()=>doApply({type:'passReaction',player:p}),'ghost'));};
const _rm=renderMain;renderMain=function(){if(!(S&&S.blazePend&&!S.react&&!PG&&mode==='game')){_rm();return;}
draw();const P=el('panel');P.innerHTML='';const add=x=>P.appendChild(x);chips();if(msg&&msg!==lastMsg)toast(msg);lastMsg=msg;
const o=S.operatives[S.blazePend],p=o.owner,L=legalActions(S,geo),ban=E('div','banner');ban.style.setProperty('--c',(OWN[p]||{}).c||'#888');
ban.appendChild(E('b','',loc('blaze.title')));ban.appendChild(E('span','',loc('ban.player',{p,team:teamName(p)})));add(ban);add(E('p','hint',loc('blaze.hint',{n:nm(o.id)})));
for(const a of L)add(btn(loc('blaze.'+a.choice),()=>doApply(a),a.choice==='roll'?'pri':''));
const lg=el('log');lg.textContent=log.slice(-60).map(fmt).join('\n');lg.scrollTop=lg.scrollHeight;};
let rallySel=null,rallyDown=null;
const _rm2=renderMain;renderMain=function(){if(!(S&&S.rally&&!S.react&&!S.blazePend&&!PG&&mode==='game')){rallySel=null;_rm2();return;}
draw();const P=el('panel');P.innerHTML='';const add=x=>P.appendChild(x);chips();if(msg&&msg!==lastMsg)toast(msg);lastMsg=msg;
const p=S.rally.player,ban=E('div','banner');ban.style.setProperty('--c',(OWN[p]||{}).c||'#888');ban.appendChild(E('b','',loc('rally.title')));ban.appendChild(E('span','',loc('ban.player',{p,team:teamName(p)})));add(ban);add(E('p','hint',loc('rally.hint')));
if(rallySel&&!S.rally.left.includes(rallySel))rallySel=null;
for(const id of S.rally.left){add(btn(rallySel===id?loc('rally.dest',{n:nm(id)}):loc('rally.move',{n:nm(id)}),()=>{rallySel=id;selOp=id;render();},rallySel===id?'pri':''));add(btn(loc('rally.skip',{n:nm(id)}),()=>{rallySel=null;doApply({type:'rallySkip',operativeId:id});},'ghost'));}
add(btn(loc('rally.end'),()=>{rallySel=null;doApply({type:'rallyEnd',player:p});},'pri'));
const lg=el('log');lg.textContent=log.slice(-60).map(fmt).join('\n');lg.scrollTop=lg.scrollHeight;};
cv.addEventListener('pointerdown',e=>{rallyDown=[e.clientX,e.clientY];});
cv.addEventListener('pointerup',e=>{if(!rallySel||!S.rally||!rallyDown||Math.abs(e.clientX-rallyDown[0])+Math.abs(e.clientY-rallyDown[1])>6)return;const id=rallySel,q=ground(e),kind=geo.inEnemyControlRange(S,id)?'fallBack':'dash',W=pfWorld(S,geo,id),sn=pfSnap(W,[q[0],q[1]]);
if(!sn){msg=loc('err.prefix',{m:loc('err.cantGo')});render();return;}const r=pfNav(W,4).query(sn);if(!r){msg=loc('err.prefix',{m:loc('err.unreachable')});render();return;}
rallySel=null;doApply({type:'rallyMove',kind,operativeId:id,path:r.path});if(msg)rallySel=id;render();});
