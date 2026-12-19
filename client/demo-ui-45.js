
{
const SMALL=['the','of','to'];
const cap=id=>String(id).split('-').map((w,i)=>w?(i&&SMALL.includes(w)?w:w[0].toUpperCase()+w.slice(1)):w).join(' ');
const lang=()=>{try{return LANG==='en'?'en':'cs';}catch(e){return'cs';}};
const TIPS=()=>(window.__ui12&&window.__ui12.TIPS)||{};
const st=document.createElement('style');
st.textContent='.acts{padding:4px 12px 8px;border-top:1px solid var(--line)}.acts .ah{font-family:var(--hd);letter-spacing:.1em;text-transform:uppercase;color:var(--dim);font-size:12px;margin-bottom:3px}'
+'.acts .ar{display:grid;grid-template-columns:20px minmax(90px,auto) 1fr 36px;gap:6px;align-items:center;padding:4px 6px;margin:0 0 3px;background:rgba(255,255,255,.035);border-left:3px solid var(--tc,var(--acc));cursor:default}'
+'.acts .ar.on{cursor:pointer;background:rgba(255,255,255,.07)}.acts .ar.on:hover{background:rgba(255,255,255,.14)}.acts .ar.off{opacity:.55}'
+'.acts .az{color:var(--tc,var(--acc));font-size:13px;text-align:center}.acts .an{font-family:var(--hd);font-size:14px;letter-spacing:.05em;text-transform:uppercase;white-space:nowrap}.acts .ab{font-size:12px;color:#c4cad0;line-height:1.25}.acts .ap{font-family:var(--mono);font-size:11px;color:var(--dim);text-align:right}'
+'#actPick{position:fixed;z-index:70;min-width:200px;max-width:320px;max-height:50vh;overflow:auto;background:rgba(16,18,21,.99);border:1px solid var(--line);border-top:3px solid var(--acc);box-shadow:0 10px 30px rgba(0,0,0,.7);padding:6px;display:flex;flex-direction:column;gap:4px}#actPick button{text-align:left;font-size:14px;padding:5px 10px}'
+'html body .cpwrap{display:flex!important;align-items:center;gap:12px}html body .cpwrap .cppop{left:50%;transform:translateX(-50%)}.cpwrap:has(.tmbox:hover) .cppop{display:none!important}'
+'.tmbox{position:relative;width:210px;padding:5px 12px;background:rgba(18,20,23,.88);border:1px solid var(--line);border-top:3px solid var(--tc,var(--acc));text-align:center;cursor:help;white-space:nowrap}.tmbox .tn{font-family:var(--hd);font-size:18px;letter-spacing:.1em;text-transform:uppercase;color:var(--tc,var(--acc));overflow:hidden;text-overflow:ellipsis}.tmbox .tp{font-family:var(--mono);font-size:10px;color:var(--dim);letter-spacing:.08em}'
+'.tmpop{display:none;position:absolute;top:calc(100% + 6px);width:340px;max-width:92vw;white-space:normal;text-align:left;background:rgba(14,16,19,.98);border:1px solid var(--line);border-top:3px solid var(--tc,var(--acc));box-shadow:0 8px 28px rgba(0,0,0,.7);padding:9px 12px;z-index:45}.tmbox.L .tmpop{left:0}.tmbox.R .tmpop{right:0}.tmbox:hover .tmpop,.tmbox.open .tmpop{display:block}'
+'.tmpop h5{margin:0 0 6px;font-family:var(--hd);letter-spacing:.12em;text-transform:uppercase;font-size:13px;color:var(--dim)}.tmpop .r{margin:0 0 7px;font-size:12.5px;line-height:1.35;color:#c4cad0}.tmpop .r b{display:block;font-family:var(--hd);font-size:15px;letter-spacing:.05em;text-transform:uppercase;color:var(--tc,var(--acc))}'
+'body.mob .tmbox{width:27vw;padding:3px 6px}body.mob .tmbox .tn{font-size:13px}body.mob .cpwrap{gap:6px}'
+'.term2{border-bottom:1px dotted var(--dim);cursor:help}';
document.head.appendChild(st);

const SH={'incentivise':['+1 APL spojenci do 2″ při jeho příští aktivaci','+1 APL to an ally within 2″ on its next activation'],
'trained-assassin':['Změň tomuto operativci příkaz','Change the order of this operative'],
'medikit':['Léčí Sanctifiera v dosahu kontroly o 2D3','Heals a Sanctifier in control range for 2D3'],
'geomantic-disturbance':['Výbuch na terénu do 8″: 2D6 proti zranění','Blast on terrain within 8″: 2D6 vs wounds'],
'canoptek-control':['Spojenec do 6″ hned provede volnou akci','An ally within 6″ takes a free action now'],
'molecular-breach':['Příští pohyb spojence je teleport','The next move of an ally becomes a teleport'],
'overcharge':['+1 APL Canoptek spojenci do 3″','+1 APL to a Canoptek ally within 3″'],
'cranial-overload':['−1 APL nepříteli do 3″','−1 APL to an enemy within 3″'],
'nanoscarab-beam':['Léčí Canoptek do 6″ o 3D3 (1× za TP)','Heals a Canoptek within 6″ for 3D3 (once per TP)']};
const KIND=()=>{const K=(window.__opact&&window.__opact.KINDS)||{},r={};for(const k in K)r[K[k]]=k;return r;};
let pick=null;
function closePick(){if(pick){pick.remove();pick=null;}}
document.addEventListener('pointerdown',e=>{if(pick&&!(e.target.closest&&e.target.closest('#actPick')))closePick();},true);
function openPick(row,list){closePick();pick=document.createElement('div');pick.id='actPick';
for(const a of list){const b=btn(lbl(a),()=>{closePick();doApply(a);});pick.appendChild(b);}
document.body.appendChild(pick);const r=row.getBoundingClientRect(),w=pick.offsetWidth,h=pick.offsetHeight;
let x=r.right+8;if(x+w>innerWidth-8)x=Math.max(8,r.left-w-8);let y=Math.min(r.top,innerHeight-h-8);pick.style.left=x+'px';pick.style.top=Math.max(8,y)+'px';}
function actBlock(card,o){const team=(S.teams||{})[o.owner],def=team&&TEAMDEFS[team]?TEAMDEFS[team].operatives.find(x=>x.id===o.typeId):null;if(!def)return;
const K=KIND(),rows=(def.actions||[]).filter(a=>K[a]).map(id=>({id,kind:K[id]}));
if(o.breach){rows.push({id:'molecular-breach',kind:'breachRepo',label:'Breach: Reposition',blurb:[SH['molecular-breach'][0].replace('Příští pohyb spojence je teleport','Reposition teleportem'),'Reposition by teleport']},{id:'molecular-breach',kind:'breachDash',label:'Breach: Dash',blurb:['Dash teleportem (3″)','Dash by teleport (3″)']});}
const idsA=new Set(def.actions||[]),idsF=new Set((TEAMDEFS[team]||{}).factionRules||[]);
for(const t of card.querySelectorAll('.abl .wtag')){if(idsA.has(t.dataset.tip)||idsF.has(t.dataset.tip))t.remove();}
const lg=card.querySelector('.abl .abk');if(lg)lg.textContent=T2('★ = pravidlo tohoto týmu · bez hvězdy = obecné pravidlo zbraně','★ = rule of this team · no star = generic weapon rule');
const abl=card.querySelector('.abl');if(abl&&!abl.querySelector('.wtag'))abl.remove();
if(!rows.length)return;
let L=[];try{if(S.phase==='firefight'&&S.current===o.id&&!S.react&&!S.fight)L=legalActions(S,geo);}catch(e){}
const blk=E('div','acts');blk.appendChild(E('div','ah',T2('Akce operativce','Operative actions')));
for(const r of rows){const list=L.filter(a=>a.type==='opAct'&&a.kind===r.kind&&a.operativeId===o.id);
const row=E('div','ar'+(list.length?' on':' off'));row.dataset.tip=r.id;row.dataset.t=r.label||cap(r.id);
const bl=(r.blurb||SH[r.id]||['',''])[lang()==='en'?1:0];
row.appendChild(E('span','az',String.fromCodePoint(0x26a1)));row.appendChild(E('b','an',r.label||cap(r.id)));row.appendChild(E('span','ab',bl));row.appendChild(E('span','ap','1 AP'));
row.onclick=()=>{if(!list.length){toast(S.current!==o.id?T2('Operativec teď není aktivní.','This operative is not active now.'):T2('Teď nelze: AP, dosah nepřítele, cíl nebo limit akce.','Not available now: AP, enemy range, target or action limit.'));return;}
if(list.length===1)doApply(list[0]);else openPick(row,list);};
blk.appendChild(row);}
const tb=card.querySelector('table.wp');if(tb&&tb.nextSibling)card.insertBefore(blk,tb.nextSibling);else card.appendChild(blk);}
const _ce=cardEl;cardEl=function(o){const c=_ce(o);try{actBlock(c,o);}catch(e){}return c;};

function teamBoxes(){const c=el('chips');if(!c||mode!=='game'||PG||!S||!S.cp||!S.teams)return;const w=c.querySelector('.cpwrap'),ch=w&&w.querySelector('.cpchip');if(!w||!ch||w.querySelector('.tmbox'))return;
const as=(S.deploy&&S.deploy.assign)||{},ps=Object.keys(S.cp);const l=ps.find(p=>as[p]==='left')||ps[0],r=ps.find(p=>p!==l)||l;
const mk=(p,side)=>{const team=S.teams[p],T=TEAMDEFS[team];if(!T)return null;const bx=E('div','tmbox '+side);const col=(OWN[p]||{}).c||'#e3b341';bx.style.setProperty('--tc',col);
bx.appendChild(E('div','tn',teamName(p)));bx.appendChild(E('div','tp',p));
const pop=E('div','tmpop');pop.appendChild(E('h5','',T2('Pravidla týmu','Team rules')));
for(const id of(T.factionRules||[])){const tp=TIPS()[id]||{},nmv=(()=>{try{const v=loc('ploy.'+id);return v&&v!=='ploy.'+id?v:cap(id);}catch(e){return cap(id);}})();const r2=E('div','r');r2.appendChild(E('b','',nmv));r2.appendChild(E('span','',tp[lang()]||tp.cs||''));pop.appendChild(r2);}
bx.appendChild(pop);bx.onclick=()=>bx.classList.toggle('open');return bx;};
const a=mk(l,'L'),b=mk(r,'R');if(a)w.insertBefore(a,ch);if(b)w.insertBefore(b,ch.nextSibling);}
const _ch=chips;chips=function(){_ch();try{teamBoxes();}catch(e){}};

const G2=[
[['Kill op','Kill ops'],'killop','Kill op: VP za vyřazování soupeřových operativců. Každý nově dosažený Kill grade přinese 1 VP a na konci hry dostane další 1 VP hráč s vyšším Kill grade.','Kill op: VP for incapacitating enemy operatives. Each new Kill grade you reach scores 1 VP, and at the end of the game the player with the higher Kill grade scores 1 more VP.'],
[['Kill grade'],'killgrade','Kill grade: stupeň, který roste s počtem vyřazených soupeřových operativců vzhledem k jejich počátečnímu počtu. Za každý nový stupeň získáš 1 VP.','Kill grade: a level that rises with how many enemy operatives you have incapacitated compared with their starting number. Each new level scores 1 VP.'],
[['Crit op','Crit ops','Critical op','Critical ops'],'critop','Critical op: hlavní mise hry (Secure, Loot nebo Transmission). Body získáváš akcemi na markerech a na konci turning pointů od 2. kola.','Critical op: the main mission of the game (Secure, Loot or Transmission). You score through marker actions and at the end of turning points from the 2nd onward.'],
[['Tac op','Tac ops','Tactical op','Tactical ops'],'tacop','Tactical op: vlastní taktický úkol hráče z Approved Ops. Jeho splnění přináší VP.','Tactical op: a personal objective from Approved Ops. Completing it scores VP.'],
[['Approved Ops'],'approved','Approved Ops: oficiální sada misí (ročníky 2025 a 2026), kde si hráč volí Crit op a Tac op.','Approved Ops: the official mission set (2025 and 2026 editions) where each player picks a Crit op and a Tac op.'],
[['Preliminary Ops'],'prelim','Preliminary Ops: základní sada misí s jedním Crit opem a Kill opem.','Preliminary Ops: the basic mission set with one Crit op and the Kill op.'],
[['Joint Ops'],'joint','Joint Ops: mise proti NPO, které za soupeře řídí hra.','Joint Ops: missions against NPOs that the game controls as the opponent.'],
[['Victory points','Victory point'],'vp','Victory points (VP): vítězné body. Po posledním turning pointu vyhrává hráč s nejvíc VP.','Victory points (VP): after the final turning point the player with the most VP wins.'],
[['VP'],'vp','Victory points (VP): vítězné body. Po posledním turning pointu vyhrává hráč s nejvíc VP.','Victory points (VP): after the final turning point the player with the most VP wins.',true],
[['TP'],'tp','TP = turning point (kolo hry): fáze Strategy a po ní Firefight.','TP = turning point: a Strategy phase followed by a Firefight phase.',true],
[['NPO'],'npo','NPO = non-player operative: operativec, kterého v Joint Ops ovládá hra.','NPO = non-player operative: an operative the game controls in Joint Ops.',true],
[['Drop zone','Drop zones'],'dropzone','Drop zone: území na straně desky, kam hráč na začátku hry rozmísťuje své operativce.','Drop zone: the area on one side of the board where a player sets up operatives at the start of the game.'],
[['Killzone'],'killzone','Killzone: herní deska s terénem, zde Volkus (30 × 22″).','Killzone: the board with its terrain, here Volkus (30 × 22″).'],
[['Objective marker','Objective markers'],'objmarker','Objective marker: kulatý marker (40 mm). Ovládá ho hráč, jehož operativci v dosahu 1″ mají vyšší součet APL.','Objective marker: a round 40 mm marker. It is controlled by the player whose operatives within 1″ have the higher total APL.'],
[['Secure'],'secure','Secure (Crit op): 1 AP u ovládaného markeru. Na konci turning pointu (od 2.) dostaneš 1 VP za zajištěný marker a další 1 VP, máš-li jich víc než soupeř.','Secure (Crit op): 1 AP at a marker you control. At the end of a turning point (from the 2nd) you score 1 VP for a secured marker and 1 more if you hold more than the opponent.'],
[['Loot'],'loot','Loot (Crit op): 1 AP u markeru, který v tomto turning pointu ještě nikdo nevyloupil. Dává 1 VP, nejvýš 2 VP za turning point.','Loot (Crit op): 1 AP at a marker nobody has looted this turning point. Scores 1 VP, up to 2 VP per turning point.'],
[['Transmit','Transmission'],'transmit','Transmit (Crit op): 1 AP, marker začne vysílat. Na konci turning pointu (od 2.) dostaneš 1 VP za vysílající marker pod kontrolou a další 1 VP, máš-li jich víc než soupeř.','Transmit (Crit op): 1 AP, the marker starts transmitting. At the end of a turning point (from the 2nd) you score 1 VP for a transmitting marker you control and 1 more if you hold more than the opponent.'],
[['Sabotage','Sabotáž'],'sabotage','Sabotage (Joint Ops): akce, kterou se marker označí jako sabotovaný; počet sabotovaných markerů rozhoduje o splnění mise.','Sabotage (Joint Ops): an action that marks a marker as sabotaged; the number of sabotaged markers decides the mission.'],
[['SUPPORT'],'support','SUPPORT: pravidlo nebo akce, která působí na přátelského operativce v daném dosahu. Dosah SUPPORT pravidel zvětšuje například Comms device o 3″.','SUPPORT: a rule or action that affects a friendly operative within a given range. Some equipment, such as the Comms device, extends SUPPORT range by 3″.',true],
[['Critical success','Critical successes','kritický úspěch','kritické úspěchy'],'critsucc','Kritický úspěch: kostka s výsledkem 6 (nebo od hodnoty Lethal). Způsobí vyšší hodnotu Dmg a může se použít k úderu nebo bloku.','Critical success: a die showing 6 (or the Lethal value or higher). It deals the higher Dmg value and can be used to strike or block.'],
[['Normal success','Normal successes','normální úspěch','normální úspěchy'],'normsucc','Normální úspěch: kostka, která dosáhla alespoň hodnoty Hit (útok) nebo Save (obrana), ale není kritická. Způsobí nižší hodnotu Dmg.','Normal success: a die that reached the Hit (attack) or Save (defence) value without being critical. It deals the lower Dmg value.'],
[['Escaped','Uniklo'],'escaped','Uniklo (Joint Ops): počet tvých operativců, kteří opustili desku. Počítá se do výsledku mise.','Escaped (Joint Ops): how many of your operatives left the board. It counts towards the mission result.']
];
const LABELS={move:['stat-move','Move: o kolik palců se operativec smí pohnout akcí Reposition (Charge o 2″ víc). Injured operativec má Move −2.','Move: how many inches the operative may travel with Reposition (Charge adds 2″). An Injured operative has Move −2.'],
save:['stat-save','Save: obranná kostka je úspěch, pokud padne alespoň tato hodnota. Obránce hází 3 obranné kostky.','Save: a defence die is a success if it rolls at least this value. The defender rolls 3 defence dice.'],
wounds:['stat-wounds','Wounds: zbývající a maximální zranění. Na 0 je operativec vyřazen; pod polovinou je Injured.','Wounds: remaining and maximum wounds. At 0 the operative is incapacitated; under half it is Injured.']};
const WT={a:['w-a','A (Attacks): počet útočných kostek, které zbraň hází.','A (Attacks): the number of attack dice the weapon rolls.'],hit:['w-hit','Hit: kostka je úspěch, pokud padne alespoň tato hodnota (např. 3+).','Hit: a die is a success if it rolls at least this value (e.g. 3+).'],dmg:['w-dmg','Dmg: zranění za normální/kritický úspěch (např. 3/4).','Dmg: damage per normal/critical success (e.g. 3/4).']};
try{const T=TIPS();for(const g of G2)T['g2:'+g[1]]={cs:g[2],en:g[3]};for(const k in LABELS)T['g2:'+LABELS[k][0]]={cs:LABELS[k][1],en:LABELS[k][2]};for(const k in WT)T['g2:'+WT[k][0]]={cs:WT[k][1],en:WT[k][2]};}catch(e){}
const BS=String.fromCharCode(92);
const esc=s=>[...s].map(ch=>'.*+?^${}()|[]'.includes(ch)?BS+ch:ch).join('');
let RI=null,RS=null,MI={},MS={};
try{const ci=[],cs=[];for(const g of G2){for(const t of g[0]){if(g[4]){cs.push(t);MS[t]=g[1];}else{ci.push(t);MI[t.toLowerCase()]=g[1];}}}
ci.sort((a,b)=>b.length-a.length);cs.sort((a,b)=>b.length-a.length);
const PL=BS+'p{L}',PN=BS+'p{N}',pre='(^|[^'+PL+PN+'])(',post=')(?![' + PL+PN+'])';
RI=new RegExp(pre+ci.map(esc).join('|')+post,'giu');
RS=new RegExp(pre+cs.map(esc).join('|')+post,'gu');}catch(e){RI=null;RS=null;}
function split2(t){if(!RI)return null;const hits=[];
for(const[re,map,low]of[[RI,MI,true],[RS,MS,false]]){re.lastIndex=0;let m;while((m=re.exec(t))){const s=m.index+m[1].length,term=m[2];hits.push({s,e:s+term.length,id:(low?map[term.toLowerCase()]:map[term])});if(m[0].length===0)re.lastIndex++;}}
if(!hits.length)return null;hits.sort((a,b)=>a.s-b.s);const out=[];let last=0;for(const h of hits){if(h.s<last)continue;if(h.s>last)out.push([t.slice(last,h.s)]);out.push([t.slice(h.s,h.e),h.id]);last=h.e;}if(last<t.length)out.push([t.slice(last)]);return out;}
const SKIP='.term,.term2,[data-tip],.wtag,select,option,textarea,script,style,#gloss,input,.tmpop';
function deco2(root){if(!root||!root.ownerDocument)return;const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,null),list=[];let n;
while((n=w.nextNode())){const p=n.parentNode;if(!p||n.nodeValue.length<2)continue;if(p.closest&&p.closest(SKIP))continue;list.push(n);}
for(const nd of list){const parts=split2(nd.nodeValue);if(!parts||parts.length===1&&!parts[0][1])continue;const fr=document.createDocumentFragment();
for(const[txt,id]of parts){if(!id){fr.appendChild(document.createTextNode(txt));continue;}const sp=document.createElement('span');sp.className='term2';sp.dataset.tip='g2:'+id;sp.dataset.t=txt;sp.textContent=txt;fr.appendChild(sp);}
nd.parentNode.replaceChild(fr,nd);}}
function labels(root){if(!root||!root.querySelectorAll)return;
for(const i of root.querySelectorAll('.stats i')){if(i.dataset.tip)continue;const k=i.textContent.trim().toLowerCase();if(LABELS[k]){i.dataset.tip='g2:'+LABELS[k][0];i.dataset.t=i.textContent.trim();i.style.cursor='help';}}
for(const th of root.querySelectorAll('.wp th')){if(th.dataset.tip)continue;const k=th.textContent.trim().toLowerCase();if(WT[k]){th.dataset.tip='g2:'+WT[k][0];th.dataset.t=th.textContent.trim();th.style.cursor='help';}}}
const ROOTS=['top','wPanel','ployDr','eqbar','panel','cardL','cardR','toast','dice2','accRec'];let gp=false;
const run=()=>{gp=false;for(const id of ROOTS){const r=document.getElementById(id);if(r){try{deco2(r);labels(r);}catch(e){}}}};
try{const mo=new MutationObserver(()=>{if(!gp){gp=true;requestAnimationFrame(run);}});for(const id of ROOTS){const r=document.getElementById(id);if(r)mo.observe(r,{childList:true,subtree:true});}run();}catch(e){}
window.__g2={split2,G2};
}
