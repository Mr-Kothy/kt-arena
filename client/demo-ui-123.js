// BUILD 197. MAIN MENU, SECOND VERSION: ONE CARD DESIGN. Replaces the wizard cards of demo-ui-121 (state, start and the two wrappers of pgAct / launchGame stay there, window.__wiz).
// Every card of every step has the same size and the same parts: a picture / number on top (92 px), the title, a short description and an (i) button when there is a full text. Rule sets, maps, crit ops, tac op modes and Joint Ops missions all use it; the buttons of the other menu sections (.mg) use the same frame.
// The (i) of a CRIT OP opens a window with the complete text (rules and scoring) of Secure, Loot, Transmission (Preliminary Ops, demo-ui-24) and of crit ops 4-9 of the 2025 and 2026 packs (demo-ui-33, here copied with the typos fixed); the chips of the TAC OPS of the pack open their cards (window.__ui33.TAC: archetype, reveal, rules, action, VP).
// Maps show the plan drawn from the layout with the number of objectives and of terrain pieces; the missions of Joint Ops show the description of demo-ui-59 (jdesc) read for each option.
(()=>{
const rep=(t,e)=>{try{window.__ktReport&&window.__ktReport(t,e);}catch(x){}};
const ST=window.__wiz;if(!ST)return;
const q=(s,r)=>(r||document).querySelector(s);
const css=document.createElement('style');
css.textContent='.kc-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:10px;animation:wzin .25s ease}'
+'.kc{display:flex;flex-direction:column;height:204px;text-align:left;background:linear-gradient(160deg,var(--panel2),var(--panel));border:1px solid var(--line);border-left:3px solid var(--acc);position:relative;overflow:hidden;cursor:pointer;clip-path:polygon(9px 0,100% 0,100% calc(100% - 9px),calc(100% - 9px) 100%,0 100%,0 9px);transition:background .15s,border-color .15s}'
+'.kc:hover{border-color:var(--acc);background:linear-gradient(160deg,#262a30,var(--panel))}'
+'.kc .md{flex:none;height:92px;display:flex;align-items:center;justify-content:center;background:#14161a;border-bottom:1px solid var(--line);overflow:hidden;position:relative}'
+'.kc .md img{width:100%;height:100%;object-fit:contain;display:block}'
+'.kc .md b{font-family:var(--hd);font-size:58px;line-height:1;font-weight:700;color:transparent;-webkit-text-stroke:1.5px var(--acc);letter-spacing:.04em}.kc .md b.sm{font-size:34px}'
+'.kc .md em{position:absolute;left:10px;top:6px;font-style:normal;font-family:var(--hd);font-size:11px;letter-spacing:.18em;color:var(--dim);text-transform:uppercase}'
+'.kc .bd{flex:1;min-height:0;padding:8px 12px;display:flex;flex-direction:column;gap:3px}'
+'.kc .nm{font-family:var(--hd);font-size:20px;letter-spacing:.08em;text-transform:uppercase;line-height:1.05;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
+'.kc .ds{font-family:var(--body);font-size:12px;color:var(--dim);line-height:1.3;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}'
+'.kc .inf{position:absolute;right:6px;top:6px;width:24px;height:24px;display:flex;align-items:center;justify-content:center;border:1px solid var(--line);background:rgba(10,12,14,.85);color:var(--acc);font-family:var(--hd);font-size:15px;cursor:help}.kc .inf:hover{background:var(--acc);color:#0c0d0f}'
+'.kc.on{border-color:var(--acc2);background:linear-gradient(160deg,#2a2018,var(--panel))}.kc.on .md{background:linear-gradient(160deg,var(--acc),#c9602b)}.kc.on .md b{-webkit-text-stroke:1.5px #0c0d0f}.kc.on .md em{color:#2b1a10}'
+'.kc.on:after{content:"✔";position:absolute;right:9px;bottom:5px;color:var(--acc);font-size:17px}'
+'.wz-chip{cursor:pointer}.wz-chip:hover{border-color:var(--acc)}.wz-chip.dim{opacity:.6}'
+'.mg button{min-height:80px;background:linear-gradient(160deg,var(--panel2),var(--panel));border-left:3px solid var(--acc)}.mg button:hover{background:linear-gradient(160deg,#262a30,var(--panel));border-color:var(--acc)}'
+'#kcpop{position:fixed;inset:0;z-index:90;display:none;align-items:center;justify-content:center;background:rgba(4,5,6,.84)}#kcpop.show{display:flex}'
+'#kcpop .pb{position:relative;width:min(720px,94vw);max-height:88vh;overflow:auto;background:linear-gradient(180deg,#1b1e22,#121417);border:1px solid var(--line);border-top:4px solid var(--acc);clip-path:polygon(0 0,calc(100% - 22px) 0,100% 22px,100% 100%,22px 100%,0 calc(100% - 22px));padding:20px 28px 24px}'
+'#kcpop .ph{display:flex;align-items:center;gap:18px;margin-bottom:6px}#kcpop .pn{font-family:var(--hd);font-size:64px;line-height:.9;font-weight:700;color:transparent;-webkit-text-stroke:2px var(--acc);min-width:46px;text-align:center}'
+'#kcpop h3{margin:0;font-family:var(--hd);font-size:32px;letter-spacing:.1em;text-transform:uppercase;line-height:1.05}#kcpop .pt{font-family:var(--hd);font-size:13px;letter-spacing:.18em;text-transform:uppercase;color:var(--acc)}'
+'#kcpop .ps{font-family:var(--hd);color:var(--acc);letter-spacing:.14em;text-transform:uppercase;font-size:14px;margin:16px 0 5px;border-bottom:1px solid var(--line);padding-bottom:3px}#kcpop p{margin:0 0 8px;line-height:1.5;color:var(--text)}'
+'#kcpop .x{position:absolute;right:30px;top:14px}';
document.head.appendChild(css);
const pop=document.createElement('div');pop.id='kcpop';document.body.appendChild(pop);
const closePop=()=>pop.classList.remove('show');
pop.addEventListener('click',e=>{if(e.target===pop)closePop();});document.addEventListener('keydown',e=>{if(e.key==='Escape')closePop();});
function openPop(num,title,tag,sections){pop.innerHTML='';const b=E('div','pb');const h=E('div','ph');h.appendChild(E('div','pn',num));const hh=E('div','');hh.appendChild(E('div','pt',tag));hh.appendChild(E('h3','',title));h.appendChild(hh);b.appendChild(h);
 for(const[t,x]of sections){if(!x)continue;b.appendChild(E('div','ps',t));for(const p of String(x).split('\n'))b.appendChild(E('p','',p));}
 const c=btn(T2('Zavřít','Close'),closePop,'ghost');c.className+=' x';b.appendChild(c);pop.appendChild(b);pop.classList.add('show');}
const CR={
1:['Secure','Zajišťuj markery akcí Secure; VP za zajištěný marker a za převahu.','Secure (1 AP): marker, který operativec ovládá, je secured tvým týmem, dokud ho nepřítel nezíská. Ne v 1. turning pointu ani v dosahu kontroly nepřítele.','Na konci každého turning pointu po 1.: 1 VP, máš-li secured marker, a další 1 VP, máš-li jich víc než soupeř.'],
2:['Loot','Lootuj markery; 1 VP za každé Loot, nejvýš 2 VP za turning point.','Loot (1 AP): marker, který ovládáš, je looted. Ne v 1. turning pointu, v dosahu kontroly nepřítele ani byl-li už v tomto turning pointu looted.','Za každé Loot 1 VP, nejvýš 2 VP za turning point.'],
3:['Transmission','Vysílej z ovládaného markeru; VP za vysílání a za převahu.','Transmission (1 AP): Initiate Transmission: marker, který ovládáš, vysílá do začátku dalšího turning pointu. Ne v 1. turning pointu ani v dosahu kontroly nepřítele.','Na konci každého turning pointu po 1.: 1 VP za ovládání vysílajícího markeru a další 1 VP, ovládáš-li jich víc než soupeř.'],
2025:{
4:['Orb','Přesouvej Orb mezi středem a markery hráčů; VP za markery bez Orbu.','Na začátku bitvy má Orb token střední marker. Move Orb (1 AP): operativec, který ovládá marker s Orb tokenem, ho přesune. Ze středního markeru na marker kteréhokoli hráče (tvůj výběr), z markeru hráče na střední. Ne v 1. TP, v control range nepřítele ani bez ovládání markeru s Orbem.','Na konci TP po 1. za každý marker, který ovládáš a nemá Orb, 1 VP.'],
5:['Stake Claim','Každý TP zvol marker a tvrzení; VP za převahu a za pravdivé tvrzení.','V kroku Gambit každé fáze Strategy po první, počínaje hráčem s iniciativou, každý hráč zvolí jeden marker a jedno tvrzení: tví operativci ten marker na konci TP ovládají, nebo nepřátelé ten marker na konci TP nekontestují. Každý marker smíš zvolit jen jednou za bitvu.','Na konci TP po 1. 1 VP, ovládáš-li víc markerů než soupeř, a 1 VP, je-li tvé tvrzení pravdivé.'],
6:['Energy Cells','Nos Energy Cells; VP za převahu a za nesené markery na konci bitvy.','Akci Pick Up Marker lze na každém markeru provést ve 2. TP za 2 AP navíc, ve 3. TP za 1 AP navíc (AP nelze snížit ani akci provést zdarma) a ve 4. TP normálně. Operativec nesoucí marker nemůže být odebrán a znovu nasazen dál než 6″.','Na konci TP po 1. 1 VP, ovládáš-li víc markerů než soupeř. Na konci bitvy 1 VP za každý marker, který tví operativci nesou.'],
7:['Download','Stahuj střední a soupeřovy markery; od 3. TP bonusové VP.','Download (1 AP): střední nebo soupeřův marker, který aktivní operativec ovládá, je downloaded. Ne v 1. a 2. TP, v control range nepřítele ani u markeru, který už byl v bitvě downloaded.','Na konci TP po 1. 1 VP, ovládáš-li víc markerů než soupeř (downloaded markery se ignorují). Za Download ve 3. TP 1 VP, ve 4. TP 2 VP.'],
8:['Data','Sbírej Data body na markerech a odesílej je za VP.','Compile Data (1 AP): marker, který ovládáš, získá 1 Data bod (stačí kostka). Ne v 1. TP, v control range nepřítele ani u markeru, který už v tomto TP bod získal. Send Data (1 AP): odeber všechny Data body z markeru, který ovládáš. Ne v 1., 2. a 3. TP, v control range nepřítele ani u markeru bez bodů.','Na konci 2. a 3. TP 1 VP, provedli-li tví operativci víc Compile Data než nepřátelé. Za každé Send Data tolik VP, kolik bodů bylo odebráno.'],
9:['Reboot','Tajně volíš číslo markeru; inertní markery restartuješ akcí Reboot.','Při přípravě po umístění markerů je očísluj 1 až 3. V kroku Gambit každé fáze Strategy každý hráč tajně zvolí číslo markeru (počtem kostek v ruce) a pak obě volby odhalí. Zvolili-li shodně, je ten marker v tomto TP inert. Jinak je inert marker, který nikdo nezvolil. Reboot (2 AP): inert marker, který aktivní operativec ovládá, přestane být inert. Ne v 1. TP ani v control range nepřítele.','Na konci TP po 1. za každý marker, který ovládáš, 1 VP (inert markery se ignorují).']},
2026:{
4:['Align Data-Spirits','Převáděj markery k svému týmu; VP za aligned markery.','V kroku Ready každého TP po 1. se každý marker, který ovládají tví operativci, stane pro tento TP aligned k tvému týmu. Convert Data-Spirit (1 AP): marker, který ovládáš a je aligned k soupeři, přestane být aligned. Případně se marker, který ovládáš a není aligned, stane pro tento TP aligned k tvému týmu. Ne v 1. TP ani v control range nepřítele.','Na konci TP po 1. za každý marker aligned k tvému týmu 1 VP, nejvýš 2 VP za TP.'],
5:['Sacred Ground','Konsekruj markery a znesvěcuj soupeřovy; VP za konsekrované markery.','Na konci každého TP po 1. se každý marker, který ovládáš a není konsekrovaný, stane konsekrovaný tebou. Desecrate (1 AP): marker, který ovládáš a je konsekrovaný soupeřem, přestane být konsekrovaný. Ne v 1. TP, kontestuje-li marker nepřítel, ani v control range nepřítele.','Na konci každého TP (po konsekraci) za každý marker, který ovládáš a je konsekrovaný tebou, 1 VP. Za každé Desecrate další 1 VP.'],
6:['Key Extraction','Získej Key marker u soupeře a drž ho; VP za převahu, extrakci i držení.','Extract Key (1 AP): ovládá-li aktivní operativec soupeřův marker, nese tvůj Key marker. Zbylí tví operativci ho mohou zvedat akcí Pick Up Marker. Operativec nesoucí tvůj Key marker nemůže provést Dash ani být odebrán a nasazen dál než 6″. Ne v 1. TP, v control range nepřítele, ani pokud už tví operativci akci v bitvě provedli.','Na konci TP po 1. 1 VP, ovládáš-li víc markerů než soupeř. Za Extract Key 1 VP. Na konci bitvy 1 VP, kontestují-li tví operativci tvůj Key marker (nebo soupeřův marker, pokud se Extract Key neprovedl), 2 VP, ovládají-li ho.'],
7:['Signal Pulse','Aktivuj markery signálem; VP za aktivace i za ovládání aktivovaných.','Direct Signal (1 AP): marker, který aktivní operativec ovládá, je pro tento TP activated. Ne v 1. TP, v control range nepřítele, pokud už tví operativci akci v tomto TP provedli, ani u již activated markeru.','Při Direct Signal 1 VP, ovládáš-li 2 markery, a 2 VP, ovládáš-li 3. Na konci TP po 1. 1 VP, ovládáš-li nějaký activated marker.'],
8:['Unlock Archeotech','Přesouvej své Unlock tokeny akcí Input Code; VP za převahu a držení.','Marker každého hráče začíná s jeho Unlock tokenem. Input Code (1 AP): ovládá-li aktivní operativec tvůj marker, odeber z něj svůj Unlock token a přiraď ho střednímu nebo soupeřovu markeru. Ne v 1. TP ani v control range nepřítele.','Na konci TP po 1. 1 VP, ovládáš-li víc markerů než soupeř. Při prvním Input Code v bitvě 1 VP (střední marker) nebo 2 VP (soupeřův). Na konci bitvy, ovládáš-li marker s tvým Unlock tokenem, 2 VP (střední) nebo 3 VP (soupeřův).'],
9:['Sequence Code','Skládej z markerů číselnou řadu; VP za nejdelší souvislou řadu.','V kroku Ready každého TP po 1., počínaje hráčem s iniciativou, každý přiřadí svému markeru číslo kódu 1 až 6, pak hráč s iniciativou přiřadí číslo střednímu markeru. Číslo, které už je v tomto TP přiřazeno, nelze použít. Na konci každého TP odeber čísla z markerů, které ovládáš, a přidej je do své Code Sequence, pak odstraň čísla ze zbylých markerů.','Na konci bitvy odstraň z Code Sequence duplicity a seřaď ji. Získáš tolik VP, jak dlouhá je nejdelší souvislá řada čísel (např. 1, 6, 4, 5, 5 dává 3 VP).']}};
const critOf=(rule,n)=>n<=3?CR[n]:(CR[rule]||{})[n];
const critList=rule=>{const out=[1,2,3];if(rule!=='prelim')for(let n=4;n<=9;n++)out.push(n);return out;};
const tagOf=(rule,n)=>n<=3?T2('Základní crit op (Preliminary Ops)','Basic crit op (Preliminary Ops)'):'Approved Ops '+rule;
const fix=s=>String(s==null?'':s).replace(/Nejýš/g,'Nejvýš').replace(/nejýš/g,'nejvýš').replace(/ob%řadní/g,'obřadní');
function critPop(rule,n){const c=critOf(rule,n);if(!c)return;openPop(String(n),c[0],'Crit op · '+tagOf(rule,n),[[T2('Pravidla','Rules'),c[2]],[T2('Skórování (VP)','Scoring (VP)'),c[3]]]);}
function tacPop(t){openPop(t.arch.charAt(0),t.n,'Tac op · '+t.arch+' · Approved Ops '+t.pack,[[T2('Odhalení','Reveal'),fix(t.rev)],[T2('Pravidla','Rules'),fix(t.rules)],[T2('Akce','Action'),fix(t.act)],[T2('Skórování (VP)','Scoring (VP)'),fix(t.vp)],[T2('Shrnutí','Summary'),fix(t.s)]]);}
const TC={stronghold:'#68786e','large-ruin':'#70806f','small-ruin':'#7a897e','heavy-rubble':'#808478','light-rubble':'#96988a','fire-step':'#be825a'};
const thumbs=new Map();
function thumb(v){const cu=v==='custom';if(!cu&&thumbs.has(v))return thumbs.get(v);let r={url:'',obj:0,ter:0};
 try{const mp=!cu&&VOLKUS.maps.find(m=>m.id===v),lay=mp?mp.layout:LAYOUT,objs=mp?mp.objectives:OBJ,K=6,c=document.createElement('canvas');c.width=30*K;c.height=22*K;const g=c.getContext('2d');
  g.fillStyle='#14161a';g.fillRect(0,0,c.width,c.height);for(let i=0;i<30;i++)for(let j=0;j<22;j++)if((i+j)&1){g.fillStyle='rgba(255,255,255,0.03)';g.fillRect(i*K,j*K,K,K);}
  const Z=zonesNow(),zr=(z,col)=>{if(!z)return;g.fillStyle=col;g.fillRect(z.x0*K,z.y0*K,(z.x1-z.x0)*K,(z.y1-z.y0)*K);};zr(Z.left,'rgba(70,140,230,0.25)');zr(Z.right,'rgba(245,130,55,0.25)');
  const T=buildTerrain(VOLKUS,lay);for(const t of T){g.beginPath();t.poly.forEach((p,i)=>i?g.lineTo(p[0]*K,p[1]*K):g.moveTo(p[0]*K,p[1]*K));g.closePath();g.fillStyle=TC[t.featureType]||'#7b8a80';g.fill();g.strokeStyle='rgba(0,0,0,0.55)';g.lineWidth=1;g.stroke();}
  for(const m of objs){g.beginPath();g.arc(m.x*K,m.y*K,3.2,0,7);g.fillStyle='#e8c34a';g.fill();g.strokeStyle='#14161a';g.lineWidth=1;g.stroke();}
  r={url:c.toDataURL('image/png'),obj:objs.length,ter:T.length};}catch(e){rep('ui-123 thumb',e);}
 if(!cu)thumbs.set(v,r);return r;}
function kc(host,o){const d=E('div','kc'+(o.on?' on':''));d.tabIndex=0;const md=E('div','md');
 if(o.img){const im=document.createElement('img');im.src=o.img;md.appendChild(im);}else md.appendChild(E('b',o.sm?'sm':'',o.big));if(o.tag)md.appendChild(E('em','',o.tag));d.appendChild(md);
 const bd=E('div','bd');bd.appendChild(E('div','nm',o.title));bd.appendChild(E('div','ds',o.desc||''));d.appendChild(bd);
 if(o.info){const i=E('span','inf','i');i.title=T2('Úplné znění','Full text');i.onclick=ev=>{ev.stopPropagation();o.info();};d.appendChild(i);}
 d.onclick=o.click;d.onkeydown=ev=>{if(ev.key==='Enter'||ev.key===' '){ev.preventDefault();o.click();}};host.appendChild(d);return d;}
const jdescs=new Map();
function jdescOf(js,jd){if(jdescs.size)return jdescs;const keep=js.value;try{for(const o of js.options){js.value=o.value;js.dispatchEvent(new Event('change',{bubbles:true}));jdescs.set(o.value,jd?jd.textContent:'');}}catch(e){}js.value=keep;js.dispatchEvent(new Event('change',{bubbles:true}));return jdescs;}
const ruleName=r=>r==='prelim'?'Approved Ops 2024':'Approved Ops '+r;
function build(kind){const sec=q('.sec[data-sec='+kind+']');if(!sec)return;const sel=q('select.msel',sec);if(!sel)return;
 const prev=q('.wz',sec);if(prev)prev.remove();const old=q('.mflow',sec);if(old)old.remove();sec.querySelectorAll('.msec,select,.mg,#jdesc,p.sd').forEach(e=>e.classList.add('mhide'));
 const hot=kind==='hot',kao=document.getElementById('kao'),pack=document.getElementById('aopack'),kpvp=document.getElementById('kpvp'),js=document.getElementById('jsel'),kj=document.getElementById('kjoint'),jd=document.getElementById('jdesc');
 if(hot&&!kpvp)return;if(!hot&&(!js||!kj))return;
 const aoOk=!!(kao&&pack);if(hot&&!aoOk&&ST.rule!=='prelim')ST.rule='prelim';
 if(ST.map===null||![...sel.options].some(o=>o.value===ST.map))ST.map=sel.value;else if(sel.value!==ST.map){sel.value=ST.map;sel.dispatchEvent(new Event('change',{bubbles:true}));}
 if(!hot){if(ST.mission===null)ST.mission=js.value;js.value=ST.mission;}
 const TAC=((window.__ui33&&window.__ui33.TAC)||[]);
 const mapName=()=>{const o=[...sel.options].find(x=>x.value===ST.map);return o?o.textContent:'';};
 const critSum=()=>{if(!ST.crit)return T2('crit op náhodně','crit op random');const c=critOf(ST.rule,ST.crit);return c?c[0]:String(ST.crit);};
 const steps=hot?[{id:'rules',t:T2('Pravidla','Rules'),s:()=>ruleName(ST.rule)},{id:'map',t:T2('Mapa','Map'),s:mapName},{id:'ops',t:'Tac op',s:()=>critSum()+(ST.rule==='prelim'?'':' · '+(ST.tac==='random'?T2('tac op náhodně','tac op random'):T2('tac op tajně','tac op secret')))}]
  :[{id:'mission',t:T2('Mise','Mission'),s:()=>{const o=[...js.options].find(x=>x.value===ST.mission);return o?o.textContent:'';}},{id:'map',t:T2('Mapa','Map'),s:mapName}];
 const cur=Math.max(1,Math.min(steps.length,ST.step[kind]||1));ST.step[kind]=cur;
 const box=E('div','wz');sec.appendChild(box);const go=n=>{ST.step[kind]=n;build(kind);};
 const bar=E('div','wz-steps');steps.forEach((s,i)=>{const b=document.createElement('button');b.className='wz-step'+(i+1===cur?' cur':i+1<cur?' done':'');b.appendChild(E('i','',String(i+1)));b.appendChild(E('span','',s.t));b.appendChild(E('small','',(i+1<=cur)?s.s():'–'));if(i+1<cur)b.onclick=()=>go(i+1);bar.appendChild(b);});box.appendChild(bar);
 const body=E('div','');box.appendChild(body);const id=steps[cur-1].id;
 if(id==='rules'){body.appendChild(E('div','wz-h',T2('Sada pravidel Approved Ops','Approved Ops rule set')));const g=E('div','kc-grid');body.appendChild(g);
  const nT=p=>TAC.filter(t=>t.pack===p).length;
  const R=[['prelim','2024','Preliminary',T2('Jen crit op. Bez tajných tac opů, primary opů a initiative karet.','Crit op only. No secret tac ops, primary ops or initiative cards.')+' · '+T2('Crit opy 3, tac opy 0','Crit ops 3, tac ops 0')],
   [2025,'2025','Approved Ops',T2('Crit, kill a tajný tac op, primary op, initiative karty.','Crit, kill and a secret tac op, primary op, initiative cards.')+' · '+T2('Crit opy 9, tac opy ','Crit ops 9, tac ops ')+nT(2025)],
   [2026,'2026','Approved Ops',T2('Totéž s balíčkem 2026.','The same with the 2026 pack.')+' · '+T2('Crit opy 9, tac opy ','Crit ops 9, tac ops ')+nT(2026)]].filter(r=>r[0]==='prelim'||aoOk);
  for(const[v,yr,tg,d]of R)kc(g,{on:ST.rule===v,big:yr,tag:tg,title:ruleName(v),desc:d,click:()=>{ST.rule=v;ST.crit=0;build(kind);}});}
 else if(id==='mission'){body.appendChild(E('div','wz-h',T2('Mise Joint Ops','Joint Ops mission')));const g=E('div','kc-grid');body.appendChild(g);const ds=jdescOf(js,jd);let n=0;
  for(const o of js.options){n++;kc(g,{on:o.value===ST.mission,big:String(n),tag:'Joint Ops',title:o.textContent,desc:ds.get(o.value)||'',click:()=>{ST.mission=o.value;js.value=o.value;js.dispatchEvent(new Event('change',{bubbles:true}));build(kind);}});}}
 else if(id==='map'){body.appendChild(E('div','wz-h',T2('Mapa (modrá zóna vlevo, oranžová vpravo)','Map (blue zone left, orange right)')));const g=E('div','kc-grid');body.appendChild(g);
  for(const o of sel.options){const t=thumb(o.value);kc(g,{on:o.value===ST.map,img:t.url,big:'?',title:o.textContent,desc:T2('Objektivy: ','Objectives: ')+t.obj+' · '+T2('díly terénu: ','terrain pieces: ')+t.ter,click:()=>{ST.map=o.value;sel.value=o.value;sel.dispatchEvent(new Event('change',{bubbles:true}));build(kind);}});}}
 else if(id==='ops'){
  body.appendChild(E('div','wz-h',T2('Crit op (mise)','Crit op (mission)')));const g=E('div','kc-grid');body.appendChild(g);
  kc(g,{on:!ST.crit,big:'?',tag:T2('Výchozí','Default'),title:T2('Náhodně','Random'),desc:T2('Hodí se v přípravě hry, jako podle pravidel.','Rolled in the pregame, as by the rules.'),click:()=>{ST.crit=0;build(kind);}});
  for(const n of critList(ST.rule)){const c=critOf(ST.rule,n);if(!c)continue;kc(g,{on:ST.crit===n,big:String(n),tag:n<=3?T2('Základní','Basic'):String(ST.rule),title:c[0],desc:c[1],info:()=>critPop(ST.rule,n),click:()=>{ST.crit=n;build(kind);}});}
  body.appendChild(E('div','wz-h','Tac op'));
  if(ST.rule==='prelim')body.appendChild(E('p','wz-desc',T2('Preliminary Ops (2024) nemají tac opy ani primary op: hraje se jen crit op.','Preliminary Ops (2024) have no tac ops and no primary op: only the crit op is played.')));
  else{const g2=E('div','kc-grid');body.appendChild(g2);
   kc(g2,{on:ST.tac==='secret',big:T2('TAJNĚ','SECRET'),sm:1,tag:T2('Výchozí','Default'),title:T2('Tajný výběr','Secret choice'),desc:T2('Po sestavení týmů si každý hráč tac op vybere tajně (hot seat: předání zařízení). Nabídka závisí na archetypu týmu.','After the teams are built each player picks a tac op in secret (hot seat: hand the device over). The list depends on the team archetype.'),click:()=>{ST.tac='secret';build(kind);}});
   kc(g2,{on:ST.tac==='random',big:T2('NÁHODNĚ','RANDOM'),sm:1,tag:T2('Rychlá hra','Quick'),title:T2('Náhodný','Random'),desc:T2('Oba hráči dostanou náhodný implementovaný tac op svého týmu.','Both players get a random implemented tac op of their team.'),click:()=>{ST.tac='random';build(kind);}});
   try{const L=TAC.filter(t=>t.pack===ST.rule),A=window.__ao;if(L.length){body.appendChild(E('div','wz-h',T2('Tac opy v balíčku ','Tac ops in the pack ')+ST.rule+T2(' (klikni pro úplné znění)',' (click for the full text)')));const ch=E('div','wz-chips');
    for(const t of L){const ok=!!(A&&A.IMPL&&A.IMPL[A.slug(t.n)]),c=E('span','wz-chip'+(ok?'':' dim'),t.n);c.appendChild(E('small','',t.arch+(ok?'':' · '+T2('zatím neimplementováno','not implemented yet'))));c.onclick=()=>tacPop(t);ch.appendChild(c);}body.appendChild(ch);
    if(ST.rule===2025)body.appendChild(E('p','wz-desc',T2('Ze zdroje jsou dostupné jen tyto karty balíčku 2025; Recon karty tohoto balíčku chybí.','Only these cards of the 2025 pack are available from the source; the Recon cards of this pack are missing.')));}}catch(e){}}}
 const foot=E('div','wz-foot');box.appendChild(foot);
 foot.appendChild(cur>1?btn(T2('Zpět','Back'),()=>go(cur-1),'ghost'):E('span',''));
 if(cur<steps.length)foot.appendChild(btn(T2('Další','Next'),()=>go(cur+1),'pri'));
 else foot.appendChild(btn(T2('Spustit hru','Start the game'),()=>{
  if(hot){ST.arm=true;if(ST.rule==='prelim'||!aoOk)kpvp.click();else{pack.value=String(ST.rule);pack.dispatchEvent(new Event('change',{bubbles:true}));kao.click();}}
  else kj.click();},'pri'));}
const _ss=showSec;showSec=function(id){_ss(id);try{if(id==='hot')build('hot');else if(id==='solo')build('solo');}catch(e){rep('ui-123 menu',e);}};
try{const on=q('.sec.on');if(on){const id=on.getAttribute('data-sec');if(id==='hot'||id==='solo')build(id);}}catch(e){}
})();
