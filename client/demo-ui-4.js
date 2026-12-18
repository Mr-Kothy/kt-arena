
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

(function(){
const css='#dicebox{position:fixed;left:50%;bottom:64px;transform:translateX(-50%);z-index:18;display:flex;flex-direction:column;gap:8px;align-items:center;pointer-events:none;max-width:92vw}'
+'.dcard{pointer-events:auto;background:rgba(18,20,23,.95);border:1px solid var(--line);border-top:3px solid var(--acc);padding:8px 12px;min-width:300px;max-width:560px;box-shadow:0 6px 24px rgba(0,0,0,.55);animation:dcin .25s ease-out;cursor:pointer;transition:opacity .35s,transform .35s}'
+'.dcard.out{opacity:0;transform:translateY(8px)}.dcard b{font-family:var(--hd);letter-spacing:.08em;text-transform:uppercase;font-size:16px}'
+'.drow{display:flex;gap:5px;align-items:center;margin:5px 0;flex-wrap:wrap}.drow i{font-style:normal;font-family:var(--hd);color:var(--dim);letter-spacing:.08em;font-size:13px;min-width:96px}'
+'.die{width:32px;height:32px;border-radius:6px;background:#2a2d32;border:2px solid #555;display:flex;align-items:center;justify-content:center;font-family:var(--hd);font-size:20px;font-weight:700}'
+'.die.roll{animation:dspin .45s linear infinite}.die.ok{border-color:var(--ok);background:#20382a}.die.crit{border-color:var(--A);background:#4a3f16;color:#ffe08a}.die.fail{opacity:.55;border-color:#744}'
+'.dtxt{font-size:13px;line-height:1.35}.dhelp{font-size:12px;color:var(--dim);margin-top:3px}'
+'@keyframes dspin{0%{transform:rotate(0) scale(1)}50%{transform:rotate(180deg) scale(1.15)}100%{transform:rotate(360deg) scale(1)}}@keyframes dcin{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}';
const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
const box=document.createElement('div');box.id='dicebox';document.body.appendChild(box);
const face=()=>String(1+Math.floor(Math.random()*6));
const Q=[];let pumping=false;function pump(){if(!Q.length){pumping=false;return;}pumping=true;if(box.children.length<3)showCard(...Q.shift());setTimeout(pump,Q.length>4?450:1100);}
function addCard(...a){Q.push(a);if(!pumping)pump();}
function showCard(title,rows,lines,help){const c=E('div','dcard');c.appendChild(E('b','',title));const dice=[];
for(const r of rows){const row=E('div','drow');row.appendChild(E('i','',r.label));r.rolls.forEach((v,i)=>{const d=E('div','die roll',face());row.appendChild(d);dice.push([d,v,r.cls[i]||'ok']);});c.appendChild(row);}
for(const t of lines)c.appendChild(E('div','dtxt',t));if(help)c.appendChild(E('div','dhelp',help));
box.appendChild(c);
let k=0;const tm=setInterval(()=>{for(const q of dice)q[0].textContent=face();if(++k>=7){clearInterval(tm);for(const[d,v,cl]of dice){d.textContent=String(v);d.className='die '+cl;}}},70);
const kill=()=>{clearInterval(tm);c.classList.add('out');setTimeout(()=>{if(c.parentNode)c.parentNode.removeChild(c);},380);};c.onclick=kill;setTimeout(kill,7000);}
const one=(label,v,ok)=>[{label,rolls:[v],cls:[ok?'ok':'fail']}];
function diceCard(e){try{const n=id=>nm(id);switch(e.t){
case'shoot':{const t=S.operatives[e.target],sv=t?t.save:6,ar=e.attackRolls||[],dr=e.defenceRolls||[],k=e.attack?e.attack.n+e.attack.c:0;
const good=new Set(ar.map((v,i)=>[v,i]).sort((a,b)=>b[0]-a[0]).slice(0,k).map(x=>x[1]));
const acl=ar.map((v,i)=>v===6?'crit':good.has(i)?'ok':'fail'),dcl=dr.map(v=>v===6?'crit':(v!==1&&v>=sv)?'ok':'fail');
const lines=[loc('dice.shoot.res',{an:e.attack.n,ac:e.attack.c,dn:e.defence.n,dc:e.defence.c,d:e.damage})];if(e.devastating)lines.push(loc('dice.devastating',{d:e.devastating}));if(e.ignored)lines.push(loc('dice.ignored'));
addCard(loc('dice.shoot',{a:n(e.attacker),t:n(e.target)}),[{label:loc('dice.atk'),rolls:ar,cls:acl},{label:loc('dice.def',{s:sv}),rolls:dr,cls:dcl}],lines,loc('dice.shoot.help'));break;}
case'fightRoll':{const cl=(x)=>x.rolls.map(v=>v===6?'crit':(v!==1&&v>=x.hit)?'ok':'fail');
addCard(loc('dice.fight',{a:n(e.attacker),d:n(e.defender)}),[{label:loc('dice.fight.row',{n:S.operatives[e.attacker].name,h:e.a.hit||'-'}),rolls:e.a.rolls||[],cls:cl(e.a)},{label:loc('dice.fight.row',{n:S.operatives[e.defender].name,h:e.d.hit||'-'}),rolls:e.d.rolls||[],cls:cl(e.d)}],[loc('dice.fight.res',{an:e.a.n,ac:e.a.c,dn:e.d.n,dc:e.d.c})],loc('dice.fight.help'));break;}
case'stunTest':addCard(loc('dice.stun',{n:n(e.operativeId)}),one('D6',e.roll,e.ok),[loc(e.ok?'dice.stun.ok':'dice.stun.no',{r:e.roll})],loc('dice.stun.help'));break;
case'dousedTest':addCard(loc('dice.doused',{n:n(e.operativeId)}),one('D6',e.roll,e.ok),[loc(e.ok?'dice.doused.ok':'dice.doused.no',{r:e.roll})],loc('dice.doused.help'));break;
case'blazeRoll':addCard(loc('dice.blazeRoll',{n:n(e.operativeId)}),one('D6',e.roll,e.ok),[loc(e.ok?'dice.blazeRoll.ok':'dice.blazeRoll.no',{r:e.roll})],loc('dice.blazeRoll.help'));break;
case'blazeDamage':addCard(loc('dice.blazeDmg',{n:n(e.operativeId)}),one('D3',e.damage,false),[loc('dice.blazeDmg.t',{d:e.damage})],loc('dice.blazeDmg.help'));break;
case'hot':addCard(loc('dice.hot',{n:n(e.operativeId)}),one('D6',e.damage/2,false),[loc('dice.hot.t',{r:e.damage/2,d:e.damage})],loc('dice.hot.help'));break;
case'mine':addCard(loc('dice.mine',{n:n(e.operativeId)}),one('D3',e.damage-3,false),[loc('dice.mine.t',{d:e.damage})],'');break;
case'eqCp':addCard(loc('dice.cp'),one('3D6',e.roll,true),[loc('dice.cp.t',{r:e.roll,p:e.player})],'');break;
case'heal':addCard(loc('dice.heal',{n:n(e.operativeId)}),one('D3',e.amount,true),[loc('dice.heal.t',{a:e.amount})],'');break;
case'initRoll':{const pl=e.pl||['A','B'];addCard(loc('dice.init'),[{label:pl[0],rolls:[e.a],cls:[e.w===pl[0]?'ok':'fail']},{label:pl[1],rolls:[e.b],cls:[e.w===pl[1]?'ok':'fail']}],[loc('dice.init.t',{w:e.w})],loc('dice.init.help'));break;}
}}catch(err){}}
const _ab=absorb;absorb=function(events,before,now){for(const e of events)diceCard(e);return _ab(events,before,now);};
})();
