// BUILD 178. THE SHOT WINDOW (#sd), WRITTEN FROM SCRATCH. It replaces everything that earlier builds did to a shot: the reaction card #shotWin, the step bar and the "Pass" button of demo-ui-109, and the result card of demo-ui-5 for shots (body.sdOn hides the .bd cards in #dice2 while the window exists).
// ONE WINDOW, ONE ELEMENT, from the first question to the result; it is never replaced, only updated in place (dice that did not change are not redrawn).
// RULES ORDER (game.js, runShoot): 1 target (redirect ploys of the defender), 2 attack dice (re-roll of the attacker: Command Re-roll one die, Ardent Eradication several dice), 3 defence dice (re-roll of the defender), 4 damage (ignore-damage ploy). A step bar shows it. The engine asks only when a ploy is possible; without any reaction the window just plays the whole result.
// TWO SOURCES FEED THE WINDOW:
//  a) reactPanel (demo-ui-2) for a shot reaction (s.react.kind==='shoot'): the window is updated from s.react (r.cur.pool = attack dice with the done flags, r.cur.def = defence dice, r.window) and the legal actions L: clickable dice (re-roll), ploy buttons, "No reaction", "Skip the rest of this shot" and the automatic pass checkbox. The panel Akce only says that the shot is resolved in the dice window.
//  b) absorb: every event 'shoot' (the final result: attackRolls, defenceRolls, attack {n,c}, defence {n,c}, damage, stun, devastating, ignored; hot damage of the same batch is added) is queued and PLAYED in the window: the attack dice tumble and land (about 0.7 s, staggered), then the defence dice (a cover die is shown as a free success), then the damage counts up, the line "target: before -> after wounds", incapacitation, Stun, Devastating, Hot. Several events of one batch (blast, torrent) are played one after another in the same window. Duplicate events within 2.5 s are ignored.
// Dice are real pip faces (1-6): green = success, gold = critical, grey = fail; an orange badge marks a die that was re-rolled. The preview during the windows classifies by the hit / save value (6 critical, 1 always fails); the final result uses the numbers of the engine.
// The window stays 12 s after the result or until it is closed; a new action (not a reaction) closes it. body.sdDec (decisions) hides the centred frame of the panel and #ktHud. ctx remembers shooter, target, weapon name and hit value from the action (doApply) for shots without any reaction window.
// Settings > "Reactions during a shot": in the window (default) / skip (the reaction windows are passed automatically, only the result is played; Command Re-roll cannot be used then). Key kt-arena-rxshoot = win | skip. Other reactions (fight, redeem, strike) are untouched.
(()=>{
const KEY='kt-arena-rxshoot';let md='win';try{if(localStorage.getItem(KEY)==='skip')md='skip';}catch(e){}
const rep=(t,e)=>{try{window.__ktReport&&window.__ktReport(t,e);}catch(x){}};
const css=document.createElement('style');
css.textContent='#sd{position:fixed;left:50%;top:max(64px,7vh);transform:translateX(-50%);z-index:40;width:min(760px,95vw);max-height:calc(100vh - 80px);overflow:auto;background:rgba(12,14,17,.98);border:1px solid var(--line);border-top:5px solid var(--c,#f47d44);box-shadow:0 14px 60px rgba(0,0,0,.7);padding:14px 18px;text-align:center;animation:sdin .25s ease-out}'
+'@keyframes sdin{from{opacity:0;transform:translate(-50%,-10px)}to{opacity:1;transform:translate(-50%,0)}}'
+'#sd .sdt{font-family:var(--hd);font-size:26px;letter-spacing:.08em;text-transform:uppercase;line-height:1.15}#sd .sds0{font:12px var(--mono);color:var(--dim);margin:4px 0 8px}'
+'#sd .sdsteps{display:flex;gap:4px;margin:0 0 10px}#sd .sdsteps span{flex:1;padding:3px 4px;font-family:var(--hd);font-size:13px;letter-spacing:.08em;text-transform:uppercase;border:1px solid var(--line);color:var(--dim)}#sd .sdsteps span.on{color:#0c0d0f;background:var(--c,#f47d44);border-color:var(--c,#f47d44)}#sd .sdsteps span.dn{color:#9ad37a;border-color:#3d5a3d}'
+'#sd .sdrow{display:flex;align-items:center;gap:14px;margin:10px 0;justify-content:center;flex-wrap:wrap}#sd .sdl{min-width:120px;text-align:right;font-family:var(--hd);font-size:17px;letter-spacing:.06em;text-transform:uppercase;color:var(--dim)}#sd .sdd{display:flex;gap:10px;flex-wrap:wrap;justify-content:flex-start;min-width:60px}'
+'#sd .sdie{position:relative;width:54px;height:54px;border-radius:9px;background:#e9e6dc;border:3px solid #2a2d33;box-sizing:border-box;padding:5px;transition:transform .12s}#sd .sdie .pg{width:100%;height:100%;display:grid;grid-template-columns:repeat(3,1fr);grid-template-rows:repeat(3,1fr);place-items:center}#sd .sdie .pg i{width:9px;height:9px;border-radius:50%}#sd .sdie .pg i.pp{background:#15171a}'
+'#sd .sdie.ng{background:#5d6168;opacity:.8}#sd .sdie.ok{border-color:#58c970;box-shadow:0 0 14px rgba(88,201,112,.7)}#sd .sdie.cr{border-color:#f0c040;background:#fff3c8;box-shadow:0 0 18px rgba(240,192,64,.9)}'
+'#sd .sdie.roll{animation:sdroll .26s linear infinite;background:#d8d4c6;border-color:#555}@keyframes sdroll{0%{transform:rotate(-14deg) translateY(-3px)}50%{transform:rotate(12deg) translateY(2px)}100%{transform:rotate(-14deg) translateY(-3px)}}'
+'#sd .sdie.land{animation:sdland .4s ease-out}@keyframes sdland{0%{transform:scale(1.3)}100%{transform:scale(1)}}#sd .sdie.clk{cursor:pointer}#sd .sdie.clk:hover{transform:translateY(-4px);border-color:#f47d44}#sd .sdie.sel{outline:3px solid #f47d44}'
+'#sd .sdie .rrb{display:none;position:absolute;right:-7px;top:-9px;background:#f47d44;color:#000;font:700 11px var(--body);border-radius:50%;width:17px;height:17px;line-height:17px}#sd .sdie.rr .rrb{display:block}#sd .sdf{font:600 13px var(--body);color:#9ad37a;border:1px dashed #3d5a3d;padding:4px 8px}'
+'#sd .sdres{margin:10px 0 4px}#sd .sdres .big{font-family:var(--hd);font-size:46px;letter-spacing:.06em;line-height:1.1}#sd .big.hit{color:#ff6a5c}#sd .big.miss{color:#cfd6dd}#sd .ln{font-size:15px;margin:3px 0}#sd .ln.dim{color:var(--dim);font-size:13px}#sd .ln.dead{color:#ff8a80;font-weight:700}'
+'#sd .sdq{margin:8px 0 4px;font-size:15px}#sd .sdq .cp{color:var(--dim);font-size:13px}#sd .sdb{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin-top:8px}#sd .sdb button{width:auto}#sd .sdrule{margin-top:10px;font-size:12px;color:var(--dim);line-height:1.4}'
+'body.sdOn #dice2 .bd{display:none!important}body.sdDec #wPanel.center{display:none!important}body.sdDec #ktHud{display:none!important}';
document.head.appendChild(css);
const E2=(c,t)=>E('div',c,t),wait=ms=>new Promise(r=>setTimeout(r,ms));
const PIPS={1:[4],2:[0,8],3:[0,4,8],4:[0,2,6,8],5:[0,2,4,6,8],6:[0,2,3,5,6,8]};
const RULE=T2('Pravidla: kostka uspěje při hodu rovném nebo vyšším než zásah (útok) či save (obrana); 1 vždy selže, 6 je kritický úspěch. Každý úspěch obrany zruší úspěch útoku; zbylé úspěchy útoku způsobí zranění zbraně (normální nebo kritické).','Rules: a die succeeds on a roll equal to or higher than the hit (attack) or save (defence) value; a 1 always fails, a 6 is a critical success. Each defence success cancels an attack success; the remaining attack successes cause the weapon damage (normal or critical).');
const STEPS=[T2('Výběr cíle','Target'),T2('Útok','Attack'),T2('Obrana','Defence'),T2('Zranění','Damage')];
let sd=null,P=null,key='',closeT=0,queue=[],playing=false,gen=0,ctx=null,sel=[],done=false,dT=0;const seen=new Map();
function mkDie(){const d=E2('sdie');d.appendChild(E2('pg'));d.appendChild(E('span','rrb','↻'));return d;}
function setFace(d,v){const pg=d.firstChild;pg.textContent='';for(let i=0;i<9;i++){const c=document.createElement('i');if(PIPS[v].includes(i))c.className='pp';pg.appendChild(c);}}
function pd(d){d.classList.remove('ok','cr','ng','rr','clk','sel');d.classList.add(d._cl);if(d._rr)d.classList.add('rr');if(d._click)d.classList.add('clk');if(d._sel)d.classList.add('sel');}
function tumble(d,v,delay,ms){clearInterval(d._iv);clearTimeout(d._to);d._roll=true;d.dataset.v=v;d.classList.remove('ok','cr','ng','clk','sel');d.classList.add('roll');
 d._to=setTimeout(()=>{d._iv=setInterval(()=>setFace(d,1+Math.floor(Math.random()*6)),70);d._to=setTimeout(()=>{clearInterval(d._iv);d._roll=false;setFace(d,v);d.classList.remove('roll');pd(d);d.classList.add('land');setTimeout(()=>d.classList.remove('land'),420);},ms);},delay);}
function setDice(row,rolls,done_,thr,o){o=o||{};const box=row.querySelector('.sdd');row.style.display='';while(box.children.length>rolls.length)box.lastChild.remove();
 rolls.forEach((v,i)=>{let d=box.children[i];const isNew=!d;if(isNew){d=mkDie();setFace(d,1+Math.floor(Math.random()*6));box.appendChild(d);}const chg=!isNew&&+d.dataset.v!==v;
  d._cl=v===6?'cr':(v>=thr&&v>1?'ok':'ng');d._rr=!!(done_&&done_[i]);d._click=o.click?(()=>o.click(i)):null;d._sel=!!(o.sel&&o.sel.includes(i));d.onclick=d._click;
  if(isNew||chg)tumble(d,v,isNew?i*90:0,isNew?700:800);else if(!d._roll){setFace(d,v);pd(d);}});
 row.querySelector('.sdf').style.display=o.free?'':'none';}
function mkRow(label){const r=E2('sdrow');r.style.display='none';r.appendChild(E2('sdl',label));r.appendChild(E2('sdd'));const f=E2('sdf',T2('+1 automatický úspěch (kryt)','+1 automatic success (cover)'));f.style.display='none';r.appendChild(f);return r;}
function open(){if(sd&&sd.isConnected)return;sd=E2('');sd.id='sd';P={t:E2('sdt'),s0:E2('sds0'),st:E2('sdsteps'),atk:mkRow(T2('Útok','Attack')),def:mkRow(T2('Obrana','Defence')),res:E2('sdres'),q:E2('sdq'),b:E2('sdb'),rule:E2('sdrule',RULE)};
 for(const k of['t','s0','st','atk','def','res','q','b','rule'])sd.appendChild(P[k]);document.body.appendChild(sd);document.body.classList.add('sdOn');}
function close(){clearTimeout(closeT);clearTimeout(dT);gen++;queue=[];playing=false;if(sd)sd.remove();sd=null;P=null;key='';done=false;document.body.classList.remove('sdOn','sdDec');}
function reset(){for(const r of[P.atk,P.def]){r.querySelector('.sdd').textContent='';r.style.display='none';}P.res.textContent='';P.q.textContent='';P.b.textContent='';}
function setSteps(idx){P.st.textContent='';STEPS.forEach((n,i)=>P.st.appendChild(E('span',i===idx?'on':(i<idx?'dn':''),(i<idx?'✓ ':'')+n)));}
function begin(k,A,T,w,col){if(!sd||!sd.isConnected||key!==k||done){open();reset();key=k;done=false;sel=[];}clearTimeout(closeT);sd.style.setProperty('--c',col);P.t.textContent=nm(A.id)+' → '+nm(T.id)+(w?' · '+w:'');}
function defer(){clearTimeout(dT);dT=setTimeout(()=>{if(playing)defer();else render();},350);}
// ---- a) decisions from the reaction windows ----
function upd(L){const r=S.react,p=r.player,o=S.operatives[r.attackerId],e=r.seq[r.i],t=S.operatives[e.id],c=r.cur,w=o.weapons[r.weapon],win=r.window;
 ctx={att:o.id,tgt:t.id,wname:w.name,hit:r.hit};begin(o.id+'>'+t.id,o,t,w.name,(OWN[o.owner]||{}).c||'#f47d44');document.body.classList.add('sdOn','sdDec');
 setSteps({target:0,attack:1,defence:2,damage:3}[win]!==undefined?{target:0,attack:1,defence:2,damage:3}[win]:1);
 P.s0.textContent=T2('Zásah ','Hit ')+r.hit+'+ · '+T2('Obrana ','Save ')+t.save+'+'+(e.cover?T2(' · cíl v krytu',' · target in cover'):'')+(e.obscured?T2(' · zakrytý',' · obscured'):'');
 const act=pl=>L.filter(a=>a.type==='reaction'&&a.ploy===pl),cr=act('command-reroll'),ard=act('ardent-eradication');
 P.res.textContent='';P.q.textContent='';P.b.textContent='';
 if(c&&win!=='target'){const pool=c.pool,rolls=c.pf?c.pf.rolls:pool.rolls,dn=(pool.done&&pool.done.length===rolls.length)?pool.done:null;let click=null;
  if(win==='attack'){if(ard.length)click=i=>{if(pool.done[i])return;const k=sel.indexOf(i);if(k>=0)sel.splice(k,1);else sel.push(i);upd(L);};else if(cr.length)click=i=>{const a=cr.find(x=>x.die===i);if(a){sel=[];doApply(a);}};}
  setDice(P.atk,rolls,dn,r.hit,{click,sel:win==='attack'?sel:null});}else P.atk.style.display='none';
 if((win==='defence'||win==='damage')&&c){const dd=c.def;let click=null;if(win==='defence'&&cr.length)click=i=>{const a=cr.find(x=>x.die===i);if(a)doApply(a);};setDice(P.def,dd.rolls,dd.done,t.save,{click,free:dd.free>0});
  if(c.att)P.res.appendChild(E2('ln',T2('Úspěchy útoku: ','Attack successes: ')+c.att.n+T2(' normální, ',' normal, ')+c.att.c+T2(' kritické.',' critical.')));}else P.def.style.display='none';
 P.q.appendChild(E2('',loc('ban.player',{p,team:teamName(p)})));P.q.appendChild(E2('cp',loc('gm.cp',{p,n:S.cp[p]})));
 const txt=win==='target'?loc('rx.target'):win==='attack'?loc('rx.attackDice'):win==='defence'?loc('rx.defenceDice'):win==='damage'?loc('rx.damage',{d:c.wmod.dmg[0]}):'';if(txt)P.q.appendChild(E2('',txt));
 const cost=' ('+loc('gm.cost',{n:1})+')',B=(t_,f,cl)=>{const b=btn(t_,f,cl);P.b.appendChild(b);return b;};
 if(win==='target')for(const a of L.filter(x=>x.type==='reaction'))B(rxName(a.ploy)+' → '+nm(a.target)+cost,()=>doApply(a),'pri');
 if(win==='attack'&&ard.length){const b=B(rxName('ardent-eradication')+' ('+sel.length+')'+cost,()=>{const dice=sel.slice();sel=[];doApply({type:'reaction',player:p,ploy:'ardent-eradication',dice});},'pri');if(!sel.length){b.disabled=true;b.style.opacity=0.4;}
  if(cr.length){const b2=B(rxName('command-reroll')+cost,()=>{const a=cr.find(x=>x.die===sel[0]);sel=[];if(a)doApply(a);},'pri');if(sel.length!==1){b2.disabled=true;b2.style.opacity=0.4;}}}
 if(win==='damage')for(const a of act(r.ploy))B(rxName(a.ploy)+cost,()=>doApply(a),'pri');
 B(T2('Bez reakce – pokračovat','No reaction – continue'),()=>{sel=[];try{rxSel=[];}catch(x){}doApply({type:'passReaction',player:p});},'ghost');
 B(T2('Nereagovat – přeskočit zbytek střelby','Pass – skip the rest of this shot'),()=>{sel=[];try{rxSel=[];}catch(x){}let g=0;const at=r.attackerId;while(S.react&&S.react.kind==='shoot'&&S.react.player===p&&S.react.attackerId===at&&g++<8)doApply({type:'passReaction',player:p});},'ghost');
 const cb=document.createElement('label');cb.style.cssText='display:flex;gap:8px;align-items:center;font-size:13px;color:var(--dim);width:100%;justify-content:center';const ck=document.createElement('input');ck.type='checkbox';ck.checked=!!autoReact[p];ck.onchange=()=>{autoReact[p]=ck.checked;};cb.appendChild(ck);cb.appendChild(E('span','',loc('rx.auto')));P.b.appendChild(cb);}
// ---- b) the result is played ----
function countUp(el,n,pre){let i=0;el.textContent=pre+0;if(n<=0)return;const iv=setInterval(()=>{i++;el.textContent=pre+i;if(i>=n)clearInterval(iv);},Math.max(45,520/n));}
async function play(e,g,left){await wait(40);if(g!==gen)return;const A=S.operatives[e.attacker],T=S.operatives[e.target];if(!A||!T)return;
 const cm=ctx&&ctx.att===e.attacker?ctx:{},thr=cm.hit||4;begin(e.attacker+'>'+e.target,A,T,cm.wname||'',(OWN[A.owner]||{}).c||'#f47d44');document.body.classList.add('sdOn');document.body.classList.remove('sdDec');
 P.q.textContent='';P.b.textContent='';P.res.textContent='';P.s0.textContent=T2('Zásah ','Hit ')+thr+'+ · '+T2('Obrana ','Save ')+T.save+'+'+(left?T2(' · další cíl následuje',' · next target follows'):'');
 setSteps(1);setDice(P.atk,e.attackRolls||[],null,thr);await wait(1100);if(g!==gen)return;
 setSteps(2);const dr=e.defenceRolls||[],nc=dr.filter(v=>v>=T.save&&v>1&&v<6).length,free=((e.defence&&e.defence.n)||0)>nc;setDice(P.def,dr,null,T.save,{free});await wait(1100);if(g!==gen)return;
 setSteps(4);const dmg=e.damage||0,wA=T.wounds,wB=wA+dmg,dead=T.removed||wA<=0,a=e.attack||{n:0,c:0},d=e.defence||{n:0,c:0};
 const big=E2('big '+(dmg>0?'hit':'miss'));P.res.appendChild(big);countUp(big,dmg,T2('Zranění: ','Damage: '));
 P.res.appendChild(E2('ln',T2('Útok: ','Attack: ')+a.n+T2(' normální + ',' normal + ')+a.c+T2(' kritické',' critical')+' · '+T2('Obrana: ','Defence: ')+d.n+T2(' normální + ',' normal + ')+d.c+T2(' kritické',' critical')));
 P.res.appendChild(E2('ln dim',T.name+': '+wB+' → '+Math.max(0,wA)+T2(' zranění',' wounds')));
 if(dead)P.res.appendChild(E2('ln dead',T.name+T2(' umírá.',' is incapacitated.')));
 if(e.stun)P.res.appendChild(E2('ln',T2('Stun: cíl je omráčen (−1 APL).','Stun: the target is stunned (−1 APL).')));
 if(e.devastating>0)P.res.appendChild(E2('ln',T2('Devastating: ','Devastating: ')+e.devastating+T2(' zranění navíc.',' extra damage.')));
 if(e.ignored)P.res.appendChild(E2('ln',T2('Zranění bylo ignorováno (ploy).','The damage was ignored (ploy).')));
 if(e.hot)P.res.appendChild(E2('ln',T2('Hot: zbraň zranila střelce za ','Hot: the weapon hurt the shooter for ')+e.hot+'.'));
 done=true;P.b.appendChild(btn(T2('Zavřít','Close'),close,'pri'));}
async function runQ(){playing=true;const g=gen;try{while(queue.length&&g===gen){const e=queue.shift();await play(e,g,queue.length);if(g!==gen)return;if(queue.length)await wait(1600);}}catch(x){rep('ui-110 play',x);}
 if(g===gen){playing=false;if(sd)closeT=setTimeout(close,12000);else document.body.classList.remove('sdOn');}}
// ---- wiring ----
const _ab=absorb;absorb=function(events){const sh=(events||[]).filter(e=>e&&e.t==='shoot');try{if(sh.length&&mode==='game'&&!PG)document.body.classList.add('sdOn');}catch(x){}
 const r=_ab.apply(this,arguments);
 try{if(sh.length&&mode==='game'&&!PG){const hot=(events||[]).find(e=>e&&e.t==='hot'),tn=performance.now();for(const e of sh){const k=JSON.stringify(e);for(const[q,tt]of seen)if(tn-tt>2500)seen.delete(q);if(seen.has(k))continue;seen.set(k,tn);queue.push(hot&&hot.operativeId===e.attacker?Object.assign({},e,{hot:hot.damage}):e);}if(!playing)runQ();}}catch(x){rep('ui-110 absorb',x);}
 return r;};
const _da=doApply;doApply=function(a){try{if(a&&a.kind==='shoot'&&(a.type==='performAction'||a.type==='counteract')){const o=S.operatives[a.operativeId],w=o&&o.weapons[a.weapon];ctx={att:a.operativeId,tgt:a.target,wname:w?w.name:'',hit:o&&w?(o.wounds<o.maxWounds/2?w.hit+1:w.hit):4};close();}else if(a&&a.type!=='passReaction'&&a.type!=='reaction'&&sd&&!(S&&S.react)&&!playing)close();}catch(x){rep('ui-110 doApply',x);}return _da.apply(this,arguments);};
const _rp=reactPanel;reactPanel=function(add,h,L){const r=S.react;if(!r||r.kind!=='shoot')return _rp(add,h,L);
 try{if(playing)defer();else upd(L);}catch(err){rep('ui-110 upd',err);close();return _rp(add,h,L);}
 add(E('p','hint',T2('Střelba se řeší v okně s kostkami.','The shot is resolved in the dice window.')));};
let busy=false;function autoPass(){if(md!=='skip'||busy||typeof S==='undefined'||!S||mode!=='game'||PG)return;let g=0;busy=true;try{while(S&&S.react&&S.react.kind==='shoot'&&g++<16){const p=S.react.player;try{rxSel=[];}catch(e){}doApply({type:'passReaction',player:p});}}catch(e){rep('ui-110 skip',e);}finally{busy=false;}}
const _r=render;render=function(){autoPass();if(!(S&&S.react&&S.react.kind==='shoot'))document.body.classList.remove('sdDec');if(sd&&(mode!=='game'||PG))close();return _r.apply(this,arguments);};
const sec=document.querySelector('.sec[data-sec=settings]');
if(sec){const lab=E('div','msec',T2('Reakce při střelbě','Reactions during a shot'));let bt;const NAMES={win:T2('v okně střelby (výchozí)','in the shot window (default)'),skip:T2('přeskakovat (jen výsledek)','skip (result only)')};
 const refresh=()=>{bt.textContent=T2('Reakce při střelbě: ','Reactions during a shot: ')+NAMES[md];};
 bt=btn('',()=>{md=md==='win'?'skip':'win';try{localStorage.setItem(KEY,md);}catch(e){}refresh();});refresh();sec.appendChild(lab);sec.appendChild(bt);}
})();
