// BUILD 195. MAIN MENU: HOT SEAT AND SOLO AS A WIZARD. Loaded after demo-ui-59 (which made the rules / map cards) and replaces its cards in the sections Hot seat and Solo.
// Hot seat: 1. RULES (Approved Ops 2024 = Preliminary Ops, 2025, 2026) > 2. MAP (cards with a small drawn plan of the board) > 3. TAC OP (the crit op of the mission: random or chosen; how the secret tac ops are chosen: by each player in secret, or random for both) > Start.
// Solo: 1. MISSION (Joint Ops) > 2. MAP > Start. A stepper (chamfered arrows) shows the way; a finished step can be clicked to go back; every step has its summary.
// The original selects and buttons stay in the page (hidden) and are driven from here, like in demo-ui-59: kpvp / kao + #aopack (hot seat), kjoint + #jsel (solo), select.msel (map).
// The CRIT OP chosen in step 3 is applied in the pregame: pgAct (wrapped in demo-ui-101) rolls the crit op in the step 'rollCrit', this file overwrites the result with the chosen one (only for a game started from this wizard: ST.arm).
// 'Random tac op' is applied after launchGame (demo-ui-35 has set S.ao.pick, the secret choice screen): every player gets a random implemented tac op of his team and S.ao.pick is removed. The tac op of each player stays secret otherwise: it depends on the team, which is chosen after the menu.
(()=>{
const rep=(t,e)=>{try{window.__ktReport&&window.__ktReport(t,e);}catch(x){}};
const ST=window.__wiz={rule:'prelim',map:null,crit:0,tac:'secret',step:{hot:1,solo:1},mission:null,arm:false};
const q=(s,r)=>(r||document).querySelector(s);
const css=document.createElement('style');
css.textContent='.wz{display:flex;flex-direction:column;gap:14px}'
+'.wz-steps{display:flex;margin:2px 0 4px}'
+'.wz-step{flex:1;display:flex;flex-direction:column;align-items:flex-start;gap:1px;text-align:left;padding:8px 20px 8px 14px;background:var(--panel2);border:1px solid var(--line);border-left:3px solid var(--line);color:var(--dim);clip-path:polygon(0 0,calc(100% - 12px) 0,100% 50%,calc(100% - 12px) 100%,0 100%);margin-right:-6px;cursor:default;min-width:0}'
+'.wz-step i{font-style:normal;font-family:var(--hd);font-size:12px;letter-spacing:.2em;color:var(--dim)}'
+'.wz-step span{font-family:var(--hd);font-size:20px;letter-spacing:.08em;text-transform:uppercase;line-height:1.05}'
+'.wz-step small{font-family:var(--body);font-size:11px;letter-spacing:0;text-transform:none;color:var(--dim);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}'
+'.wz-step.cur{background:var(--acc);border-left-color:var(--acc2);color:#0c0d0f}.wz-step.cur i,.wz-step.cur small{color:#2b1a10}'
+'.wz-step.done{color:var(--text);border-left-color:var(--acc);cursor:pointer}.wz-step.done i:before{content:"\2714  ";color:var(--acc)}.wz-step.done:hover{background:#262a30}'
+'.wz-cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:10px;animation:wzin .25s ease}@keyframes wzin{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}'
+'.wz-card{display:flex;flex-direction:column;gap:4px;text-align:left;padding:12px 14px;background:linear-gradient(160deg,var(--panel2),var(--panel));border:1px solid var(--line);border-left:3px solid var(--acc);min-height:92px;position:relative;overflow:hidden;transition:box-shadow .15s,border-color .15s}'
+'.wz-card:hover{border-color:var(--acc);box-shadow:0 0 18px rgba(244,125,68,.28)}'
+'.wz-card .yr{font-family:var(--hd);font-size:46px;line-height:.9;color:transparent;-webkit-text-stroke:1.5px var(--acc);font-weight:700}'
+'.wz-card .nm{font-family:var(--hd);font-size:20px;letter-spacing:.1em;text-transform:uppercase;line-height:1.1}'
+'.wz-card small{font-family:var(--body);font-size:12px;letter-spacing:0;text-transform:none;color:var(--dim);line-height:1.3}'
+'.wz-card.on{background:linear-gradient(160deg,var(--acc),#c9602b);color:#0c0d0f;border-color:var(--acc2)}.wz-card.on .yr{-webkit-text-stroke:1.5px #0c0d0f}.wz-card.on small{color:#2b1a10}'
+'.wz-card.on:after{content:"\2714";position:absolute;right:10px;top:6px;font-size:18px}'
+'.wz-card img{width:100%;display:block;border:1px solid var(--line);margin-bottom:6px;background:#14161a}'
+'.wz-h{font-family:var(--hd);letter-spacing:.16em;text-transform:uppercase;color:var(--acc);font-size:14px;margin:6px 0 0;border-bottom:1px solid var(--line);padding-bottom:3px}'
+'.wz-chips{display:flex;flex-wrap:wrap;gap:5px}.wz-chip{padding:2px 9px;border:1px solid var(--line);font-family:var(--hd);letter-spacing:.06em;font-size:13px;text-transform:uppercase;background:var(--panel2)}.wz-chip.dim{opacity:.45}.wz-chip small{color:var(--dim);margin-left:6px;font-family:var(--body);text-transform:none;letter-spacing:0}'
+'.wz-foot{display:flex;justify-content:space-between;gap:10px;margin-top:6px;padding-top:10px;border-top:1px solid var(--line)}'
+'.wz-desc{color:var(--dim);margin:0;line-height:1.4}'
+'#mright.wizOn{max-width:860px}'
+'#mright{background:linear-gradient(180deg,rgba(24,26,30,.9),rgba(12,13,15,.9));clip-path:polygon(0 0,calc(100% - 22px) 0,100% 22px,100% 100%,22px 100%,0 calc(100% - 22px))}'
+'#mnav button{transition:transform .12s,background .12s,box-shadow .12s}#mnav button:hover{transform:translateX(5px);box-shadow:-3px 0 0 var(--acc)}'
+'.mt{text-shadow:0 0 24px rgba(244,125,68,.25)}.sec h2{display:flex;align-items:center;gap:12px}.sec h2:after{content:"";flex:1;height:2px;background:linear-gradient(90deg,var(--acc),rgba(244,125,68,0))}';
document.head.appendChild(css);
const TC={stronghold:'#68786e','large-ruin':'#70806f','small-ruin':'#7a897e','heavy-rubble':'#808478','light-rubble':'#96988a','fire-step':'#be825a'};
const thumbs=new Map();
function thumb(v){const cu=v==='custom';if(!cu&&thumbs.has(v))return thumbs.get(v);let url='';
 try{const mp=!cu&&VOLKUS.maps.find(m=>m.id===v),lay=mp?mp.layout:LAYOUT,objs=mp?mp.objectives:OBJ,K=6,c=document.createElement('canvas');c.width=30*K;c.height=22*K;const g=c.getContext('2d');
  g.fillStyle='#14161a';g.fillRect(0,0,c.width,c.height);for(let i=0;i<30;i++)for(let j=0;j<22;j++)if((i+j)&1){g.fillStyle='rgba(255,255,255,0.03)';g.fillRect(i*K,j*K,K,K);}
  const Z=zonesNow(),zr=(z,col)=>{if(!z)return;g.fillStyle=col;g.fillRect(z.x0*K,z.y0*K,(z.x1-z.x0)*K,(z.y1-z.y0)*K);};zr(Z.left,'rgba(70,140,230,0.25)');zr(Z.right,'rgba(245,130,55,0.25)');
  for(const t of buildTerrain(VOLKUS,lay)){g.beginPath();t.poly.forEach((p,i)=>i?g.lineTo(p[0]*K,p[1]*K):g.moveTo(p[0]*K,p[1]*K));g.closePath();g.fillStyle=TC[t.featureType]||'#7b8a80';g.fill();g.strokeStyle='rgba(0,0,0,0.55)';g.lineWidth=1;g.stroke();}
  for(const m of objs){g.beginPath();g.arc(m.x*K,m.y*K,3.2,0,7);g.fillStyle='#e8c34a';g.fill();g.strokeStyle='#14161a';g.lineWidth=1;g.stroke();}
  url=c.toDataURL('image/png');}catch(e){rep('ui-121 thumb',e);}
 if(!cu)thumbs.set(v,url);return url;}
const critList=rule=>{const out=[[1,'Secure'],[2,'Loot'],[3,'Transmission']];if(rule!=='prelim'){try{const K=window.__ao39,m=K.CRIT[rule];for(let n=4;n<=9;n++)out.push([n,K.NAME[m[n]]||('Crit op '+n)]);}catch(e){}}return out;};
const ruleName=r=>r==='prelim'?'Approved Ops 2024':'Approved Ops '+r;
const card=(host,cls,on,fn,fill)=>{const b=document.createElement('button');b.className='wz-card '+cls+(on?' on':'');fill(b);b.onclick=fn;host.appendChild(b);return b;};
function build(kind){const sec=q('.sec[data-sec='+kind+']');if(!sec)return;const sel=q('select.msel',sec);if(!sel)return;
 const old=q('.mflow',sec);if(old)old.remove();const prev=q('.wz',sec);if(prev)prev.remove();sec.querySelectorAll('.msec,select,.mg,#jdesc,p.sd').forEach(e=>e.classList.add('mhide'));
 const hot=kind==='hot',kao=document.getElementById('kao'),pack=document.getElementById('aopack'),kpvp=document.getElementById('kpvp'),js=document.getElementById('jsel'),kj=document.getElementById('kjoint'),jd=document.getElementById('jdesc');
 if(hot&&!kpvp)return;if(!hot&&(!js||!kj))return;
 const aoOk=!!(kao&&pack);if(hot&&!aoOk&&ST.rule!=='prelim')ST.rule='prelim';
 if(ST.map===null||![...sel.options].some(o=>o.value===ST.map))ST.map=sel.value;else if(sel.value!==ST.map){sel.value=ST.map;sel.dispatchEvent(new Event('change',{bubbles:true}));}
 if(!hot){if(ST.mission===null)ST.mission=js.value;js.value=ST.mission;}
 const mapName=()=>{const o=[...sel.options].find(x=>x.value===ST.map);return o?o.textContent:'';};
 const steps=hot?[{id:'rules',t:T2('Pravidla','Rules'),s:()=>ruleName(ST.rule)},{id:'map',t:T2('Mapa','Map'),s:mapName},{id:'ops',t:'Tac op',s:()=>(ST.crit?(critList(ST.rule).find(c=>c[0]===ST.crit)||[0,''])[1]:T2('crit op náhodně','crit op random'))+(ST.rule==='prelim'?'':' · '+(ST.tac==='random'?T2('tac op náhodně','tac op random'):T2('tac op tajně','tac op secret')))}]
  :[{id:'mission',t:T2('Mise','Mission'),s:()=>{const o=[...js.options].find(x=>x.value===ST.mission);return o?o.textContent:'';}},{id:'map',t:T2('Mapa','Map'),s:mapName}];
 let cur=Math.max(1,Math.min(steps.length,ST.step[kind]||1));ST.step[kind]=cur;
 const box=E('div','wz');sec.appendChild(box);const go=n=>{ST.step[kind]=n;build(kind);};
 const bar=E('div','wz-steps');steps.forEach((s,i)=>{const b=document.createElement('button');b.className='wz-step'+(i+1===cur?' cur':i+1<cur?' done':'');b.appendChild(E('i','',String(i+1)));b.appendChild(E('span','',s.t));b.appendChild(E('small','',(i+1<=cur)?s.s():'\u2013'));if(i+1<cur)b.onclick=()=>go(i+1);bar.appendChild(b);});box.appendChild(bar);
 const body=E('div','');box.appendChild(body);const id=steps[cur-1].id;
 if(id==='rules'){body.appendChild(E('div','wz-h',T2('Sada pravidel Approved Ops','Approved Ops rule set')));const g=E('div','wz-cards');body.appendChild(g);
  const R=[['prelim','2024','Preliminary Ops',T2('Jen crit op. Bez tajných tac opů, primary opů a initiative karet.','Crit op only. No secret tac ops, primary ops or initiative cards.')],[2025,'2025','Approved Ops',T2('Crit, kill a tajný tac op, primary op a initiative karty (balíček 2025).','Crit, kill and a secret tac op, primary op and initiative cards (2025 pack).')],[2026,'2026','Approved Ops',T2('Totéž s balíčkem 2026.','The same with the 2026 pack.')]].filter(r=>r[0]==='prelim'||aoOk);
  for(const[v,yr,nm,d]of R)card(g,'rule',ST.rule===v,()=>{ST.rule=v;ST.crit=0;build(kind);},b=>{b.appendChild(E('b','yr',yr));b.appendChild(E('span','nm',nm));b.appendChild(E('small','',d));});}
 else if(id==='mission'){body.appendChild(E('div','wz-h',T2('Mise Joint Ops','Joint Ops mission')));const g=E('div','wz-cards');body.appendChild(g);
  for(const o of js.options)card(g,'mis',o.value===ST.mission,()=>{ST.mission=o.value;js.value=o.value;js.dispatchEvent(new Event('change',{bubbles:true}));build(kind);},b=>{b.appendChild(E('span','nm',o.textContent));});
  if(jd&&jd.textContent)body.appendChild(E('p','wz-desc',jd.textContent));}
 else if(id==='map'){body.appendChild(E('div','wz-h',T2('Mapa (modrá zóna vlevo, oranžová vpravo)','Map (blue zone left, orange right)')));const g=E('div','wz-cards');body.appendChild(g);
  for(const o of sel.options)card(g,'map',o.value===ST.map,()=>{ST.map=o.value;sel.value=o.value;sel.dispatchEvent(new Event('change',{bubbles:true}));build(kind);},b=>{const u=thumb(o.value);if(u){const im=document.createElement('img');im.src=u;b.appendChild(im);}b.appendChild(E('span','nm',o.textContent));});}
 else if(id==='ops'){
  body.appendChild(E('div','wz-h',T2('Crit op (mise)','Crit op (mission)')));const g=E('div','wz-cards');body.appendChild(g);
  card(g,'crit',!ST.crit,()=>{ST.crit=0;build(kind);},b=>{b.appendChild(E('span','nm',T2('Náhodně','Random')));b.appendChild(E('small','',T2('Hodí se v přípravě hry, jako podle pravidel.','Rolled in the pregame, as by the rules.')));});
  for(const[n,nm]of critList(ST.rule))card(g,'crit',ST.crit===n,()=>{ST.crit=n;build(kind);},b=>{b.appendChild(E('span','nm',nm));b.appendChild(E('small','',String(n))); });
  if(ST.rule==='prelim'){body.appendChild(E('div','wz-h','Tac op'));body.appendChild(E('p','wz-desc',T2('Preliminary Ops (2024) nemají tac opy ani primary op: hraje se jen crit op.','Preliminary Ops (2024) have no tac ops and no primary op: only the crit op is played.')));}
  else{body.appendChild(E('div','wz-h','Tac op'));const g2=E('div','wz-cards');body.appendChild(g2);
   card(g2,'tac',ST.tac==='secret',()=>{ST.tac='secret';build(kind);},b=>{b.appendChild(E('span','nm',T2('Tajný výběr','Secret choice')));b.appendChild(E('small','',T2('Po sestavení týmů si každý hráč tac op vybere tajně (hot seat: předání zařízení). Nabídka závisí na archetypu týmu.','After the teams are built each player picks a tac op in secret (hot seat: hand the device over). The list depends on the archetype of the team.')));});
   card(g2,'tac',ST.tac==='random',()=>{ST.tac='random';build(kind);},b=>{b.appendChild(E('span','nm',T2('Náhodný','Random')));b.appendChild(E('small','',T2('Oba hráči dostanou náhodný implementovaný tac op svého týmu.','Both players get a random implemented tac op of their team.')));});
   try{const TAC=((window.__ui33&&window.__ui33.TAC)||[]).filter(t=>t.pack===ST.rule),A=window.__ao;if(TAC.length){body.appendChild(E('div','wz-h',T2('Tac opy v balíčku ','Tac ops in the pack ')+ST.rule));const ch=E('div','wz-chips');for(const t of TAC){const ok=!!(A&&A.IMPL&&A.IMPL[A.slug(t.n)]),c=E('span','wz-chip'+(ok?'':' dim'),t.n);c.appendChild(E('small','',t.arch));c.title=ok?'':T2('zatím neimplementováno','not implemented yet');ch.appendChild(c);}body.appendChild(ch);}}catch(e){}}}
 const foot=E('div','wz-foot');box.appendChild(foot);
 foot.appendChild(cur>1?btn(T2('Zpět','Back'),()=>go(cur-1),'ghost'):E('span',''));
 if(cur<steps.length)foot.appendChild(btn(T2('Další','Next'),()=>go(cur+1),'pri'));
 else foot.appendChild(btn(T2('Spustit hru','Start the game'),()=>{
  if(hot){ST.arm=true;if(ST.rule==='prelim'||!aoOk)kpvp.click();else{pack.value=String(ST.rule);pack.dispatchEvent(new Event('change',{bubbles:true}));kao.click();}}
  else kj.click();},'pri'));}
const _ss=showSec;showSec=function(id){_ss(id);try{const r=document.getElementById('mright');if(r)r.classList.toggle('wizOn',id==='hot'||id==='solo');if(id==='hot')build('hot');else if(id==='solo')build('solo');}catch(e){rep('ui-121 menu',e);}};
if(typeof pgAct==='function'){const _p=pgAct;pgAct=function(pg,a,ctx){const r=_p.apply(this,arguments);try{if(ST.arm&&ST.crit&&a&&a.type==='rollCrit'&&r&&typeof r==='object')r.crit=ST.crit;}catch(e){rep('ui-121 crit',e);}return r;};}
const _lg=launchGame;launchGame=function(){_lg.apply(this,arguments);try{const arm=ST.arm;ST.arm=false;
 if(arm&&ST.tac==='random'&&window.__AO&&window.__AO.on&&S&&S.ao&&S.ao.pick&&!S.joint){const A=window.__ao;let all=true;for(const p of S.order){const L=A.tacList(S,p).filter(t=>t.ok);if(!L.length){all=false;continue;}const t=L[Math.floor(Math.random()*L.length)];S.ao.tac[p]={id:t.id,revealed:false,tpPts:0};}
  if(all){delete S.ao.pick;render();}}}catch(e){rep('ui-121 tac',e);}};
try{const m=document.getElementById('mright'),on=q('.sec.on');if(m&&on){const id=on.getAttribute('data-sec');if(id==='hot'||id==='solo'){m.classList.add('wizOn');build(id);}}}catch(e){}
})();
