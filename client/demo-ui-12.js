
(function(){
const TEAMC={sanctifiers:'#e3b341','canoptek-circle':'#4ade80'};
const WRT={blaze:'sanctifiers','twin-torrent':'sanctifiers',wreathed:'sanctifiers','dimensional-banishment':'canoptek-circle'};
const SMALL=['the','of','to'];const cap=id=>String(id).split('-').map((w,i)=>w?(i&&SMALL.includes(w)?w:w[0].toUpperCase()+w.slice(1)):w).join(' ');
const rgba=(hex,a)=>{const n=parseInt(hex.slice(1),16);return'rgba('+((n>>16)&255)+','+((n>>8)&255)+','+(n&255)+','+a+')';};
const TIPS={
accurate:{cs:'Accurate X: X útočných kostek bereš jako normální úspěchy bez házení.',en:'Accurate X: retain up to X attack dice as normal successes without rolling.'},
balanced:{cs:'Balanced: jednu útočnou kostku smíš hodit znovu.',en:'Balanced: you may re-roll one attack die.'},
blast:{cs:'Blast X: po střelbě na hlavní cíl střílíš stejnou zbraní na každého dalšího viditelného operativce do X″ od něj.',en:'Blast X: after the primary target, shoot again at every other visible operative within X″ of it.'},
brutal:{cs:'Brutal: soupeř smí blokovat jen kritickými úspěchy.',en:'Brutal: the opponent can only block with critical successes.'},
ceaseless:{cs:'Ceaseless: smíš hodit znovu všechny útočné kostky se stejným výsledkem (např. všechny dvojky).',en:'Ceaseless: re-roll all attack dice showing one chosen result.'},
devastating:{cs:'Devastating X: každý ponechaný kritický úspěch hned způsobí cíli X zranění, které nelze bránit.',en:'Devastating X: each retained critical success immediately inflicts X damage on the target.'},
heavy:{cs:'Heavy: s touto zbraní se operativec v dané aktivaci nesmí pohnout a naopak.',en:'Heavy: cannot use this weapon in an activation where it moved, and cannot move after using it.'},
hot:{cs:'Hot: po střelbě hoď D6. Pokud padne méně než Hit zbraně, střelec utrpí dvojnásobek hodu zranění.',en:'Hot: after use roll a D6; if it is below the Hit stat of the weapon the shooter takes double the roll as damage.'},
lethal:{cs:'Lethal X: úspěchy s hodnotou X a víc jsou kritické.',en:'Lethal X: successes of X or higher are critical successes.'},
limited:{cs:'Limited X: zbraň jde použít jen X× za bitvu.',en:'Limited X: the weapon can be used only X times in the battle.'},
piercing:{cs:'Piercing X: obránce hází o X obranných kostek méně.',en:'Piercing X: the defender collects X fewer defence dice.'},
'piercing-crits':{cs:'Piercing Crits X: když ponecháš kritické úspěchy, obránce hází o X obranných kostek méně.',en:'Piercing Crits X: if you retain critical successes, the defender collects X fewer defence dice.'},
punishing:{cs:'Punishing: s kritickým úspěchem můžeš jednu neúspěšnou kostku změnit na normální úspěch.',en:'Punishing: with a critical success you may keep one failed die as a normal success.'},
relentless:{cs:'Relentless: smíš hodit znovu libovolné útočné kostky.',en:'Relentless: you may re-roll any of your attack dice.'},
rending:{cs:'Rending: s kritickým úspěchem můžeš jeden normální úspěch změnit na kritický.',en:'Rending: with a critical success you may upgrade one normal success to critical.'},
saturate:{cs:'Saturate: obránce nemůže využít krytu (cover save).',en:'Saturate: the defender cannot retain cover saves.'},
seek:{cs:'Seek: při výběru cíle se nebere v úvahu kryt, takže jde zasáhnout i operativce s Conceal v krytu (pokud je vidět).',en:'Seek: cover is ignored when selecting a valid target, so Concealed operatives in cover can be targeted if visible.'},
'seek-light':{cs:'Seek Light: při výběru cíle se ignoruje kryt od Light terénu.',en:'Seek Light: cover from Light terrain is ignored when selecting a valid target.'},
severe:{cs:'Severe: když nemáš žádný kritický úspěch, můžeš jeden normální změnit na kritický.',en:'Severe: with no critical successes you may turn one normal success into a critical.'},
shock:{cs:'Shock: první kritický úder v souboji navíc zahodí jeden soupeřův nevyřešený úspěch.',en:'Shock: the first critical strike also discards one unresolved success of the opponent.'},
silent:{cs:'Silent: touto zbraní smí střílet i operativec s příkazem Conceal.',en:'Silent: may shoot with this weapon while on a Conceal order.'},
stun:{cs:'Stun: s kritickým úspěchem cíl dostane −1 APL do konce své další aktivace.',en:'Stun: with a critical success the target gets −1 APL until the end of its next activation.'},
torrent:{cs:'Torrent X: střelba na hlavní cíl i na libovolně další platné cíle do X″ od něj.',en:'Torrent X: shoot the primary target and any other valid targets within X″ of it.'},
range:{cs:'Range X: platné cíle jsou jen operativci do X″ od střelce.',en:'Range X: only operatives within X″ can be valid targets.'},
'twin-torrent':{cs:'Twin Torrent: vyber až dva různé platné cíle mimo dosah kontroly přátel a střílej na oba (každý zvlášť).',en:'Twin Torrent: pick up to two different valid targets outside friendly control range and shoot both, rolling each separately.'},
wreathed:{cs:'Wreathed: zbraň smí střílet i v dosahu kontroly nepřítele. Hlavním cílem je sám operativec; střílí se jen na sekundární cíle (Blast od něj), bez krytí a Obscured.',en:'Wreathed: may shoot even in enemy control range. The operative itself is the primary target; only secondary targets are shot, never in cover or obscured.'},
'dimensional-banishment':{cs:'Dimensional Banishment: po použití zbraně hoď 2D6. Je-li výsledek vyšší než zbývající zranění cíle (pokud jsi způsobil zranění nebo ponechal kritický úspěch), je cíl vyřazen. Neplatí na Nemesis.',en:'Dimensional Banishment: after use, if you inflicted damage or kept a critical success, roll 2D6; above the target’s remaining wounds it is incapacitated. No effect on Nemesis operatives.'},
blaze:{cs:'Blaze: kritické zranění zapálí cíl (token Blaze). Při každé jeho aktivaci utrpí D3 zranění a pak buď hodí 3+ a token zhasne, nebo sníží APL o 1 a token odstraní.',en:'Blaze: critical damage sets the target alight. On each activation it takes D3 damage, then rolls a 3+ to remove the token or takes −1 APL to remove it.'},
'ministorum-sermon':{cs:'Ministorum Sermon (gambit): vyber Sanctifiera jako ORATORa (Confessora, pokud žije). Sanctifieři do 3″ od něj (6″ od Confessora) mají prospěch ze Sermonu: zranění 4 a víc jim ubere o 1.',en:'Ministorum Sermon gambit: pick an Orator (the Confessor if alive). Sanctifiers within 3″ (6″ of a Confessor) benefit: Dmg of 4+ inflicts 1 less.'},
'obelisk-node-matrix':{cs:'Obelisk Node Matrix: oblast mezi dvěma tvými Obelisk Node do 6″. Canoptek v ní mají Accurate 1 a +1 APL (max. 3).',en:'Obelisk Node Matrix: the area between two of your Obelisk Nodes within 6″. Canoptek inside gain Accurate 1 and +1 APL (max 3).'},
engage:{cs:'Engage: operativec dělá akce normálně a může provést counteract.',en:'Engage: the operative acts normally and can counteract.'},
conceal:{cs:'Conceal: nesmí Shoot ani Charge a nemůže counteract. Naopak v krytu není platným cílem.',en:'Conceal: no Shoot or Charge and no counteract, but not a valid target while in cover.'},
'commanding-declamation':{cs:'Jednou za bitvu: když viditelný nepřítel do 6″ začne akci, hoď D6. Je-li výsledek vyšší než jeho APL, akci neprovede (AP se nevrací).',en:'Once per battle, when a visible enemy within 6″ attempts an action, roll a D6. If it beats the enemy’s APL the action is blocked and the AP stay spent.'},
'lead-the-procession':{cs:'Od 2. turning pointu: když je Confessor ORATOR a provede Charge, Fall Back nebo Reposition, viditelní Sanctifieři pod Sermonem smí po jeho pohybu zdarma provést Charge, Fall Back nebo Reposition (nejvýš 3″) a musí zůstat pod Sermonem.',en:'From turning point 2, when the Confessor is the Orator and moves, visible Sanctifiers under the Sermon get a free Charge, Fall Back or Reposition of up to 3″ and must stay under the Sermon.'},
cherub:{cs:'Při ovládání markerů se jeho APL počítá o 1 nižší. S Conceal v krytu nejde zvolit za cíl (kromě do 2″). Smí použít jen zbraně z vlastní karty a z unikátních akcí jen Incentivise.',en:'Counts 1 APL lower for marker control; on Conceal in cover it cannot be targeted (except within 2″); only uses its own weapons and the Incentivise action.'},
fly:{cs:'Při Charge, Fall Back nebo Reposition může místo chůze letět: je vyjmut a postaven do vzdálenosti nejvýš Move od původního místa (mimo dosah kontroly nepřítele, kromě Charge).',en:'On Charge, Fall Back or Reposition it can fly: removed and set up again within its Move of the start, not in enemy control range unless charging.'},
incentivise:{cs:'1 AP, SUPPORT: vyber viditelného Sanctifiera do 2″ (ne Confessor, Death Cult Assassin, Miraculist, Orator). Do konce jeho příští aktivace má +1 APL. Ne v dosahu nepřítele.',en:'1 AP, SUPPORT: pick a visible Sanctifier within 2″ (not a Confessor, Death Cult Assassin, Miraculist or Orator); it gets +1 APL until the end of its next activation. Not in enemy control range.'},
'bladed-stance':{cs:'V boji (útok i odveta) smíš jeden svůj úspěch vyřešit před normálním pořadím, ale musí se použít k bloku.',en:'When fighting or retaliating, resolve one of your successes before the normal order; it must be used to block.'},
'trained-assassin':{cs:'1 AP: změň tomuto operativci příkaz. Ne v dosahu nepřítele.',en:'1 AP: change this operative’s order. Not in enemy control range.'},
'merciless-castigation':{cs:'Poprvé za aktivaci, když provede Fight a nikdo z boje není vyřazen, smí hned zdarma provést další Fight (jen proti jinému nepříteli než ten, kdo už byl vybrán, pokud je ještě platný).',en:'The first time it fights in an activation, if nobody in that fight is incapacitated, it can immediately fight again for free against a valid enemy.'},
'fanatical-retribution':{cs:'Když je vyřazen během Fight, smí ještě před odstraněním udeřit nepřítele jedním ze svých nevyřešených úspěchů.',en:'If incapacitated during a Fight, it can strike the enemy with one unresolved success before removal.'},
'sanctification-rack':{cs:'Smí provést akci Sanctification Orb. Nepočítá se do limitu jednou za turning point u vybavení.',en:'Can perform the Sanctification Orb action; it does not count against the once-per-turning-point limit of the equipment.'},
'schola-progenium-disciplinarian':{cs:'Sanctifieři do 6″ ignorují změny statů ze zranění (Injured), i u zbraní.',en:'Sanctifiers within 6″ ignore stat changes from being injured, including weapon stats.'},
'null-skull':{cs:'Nepřátelé do 4″ nemohou mít APL zvýšené: kladné změny APL se jim ruší.',en:'Enemies within 4″ cannot have their APL increased; positive APL changes are removed.'},
miracle:{cs:'Poprvé, kdy by byl vyřazen: zůstane s 1 zraněním a do konce akce ho nelze vyřadit. Zbylé kostky se zahodí a zdarma provede Dash nebo Fall Back (nejvýš 3″).',en:'The first time it would be incapacitated it survives with 1 wound and cannot be incapacitated for the rest of the action; remaining dice are discarded and it takes a free Dash or Fall Back (3″ max).'},
'holy-relic':{cs:'S touto výbavou je operativec vždy pod vlivem Sermonu.',en:'An operative with the holy relic is always benefitting from the Sermon.'},
'spread-the-word':{cs:'Když je dál než 6″ od ostatních přátelských operativců, jeho zbraně mají Severe.',en:'While more than 6″ from other friendly operatives, its weapons have Severe.'},
'defend-the-faith':{cs:'Když ovládá objective marker, je pod vlivem Sermonu.',en:'While it controls an objective marker it is benefitting from the Sermon.'},
'cult-icon':{cs:'Při určování kontroly markeru do 4″ se APL Sanctifierů, kteří ho sporují, počítá o 1 víc (pokud ho sporuje aspoň jeden).',en:'When determining control of a marker within 4″, friendly Sanctifiers contesting it count 1 higher total APL (if at least one contests).'},
'imperial-cult-devotion':{cs:'Jednou za turning point: když je připravený Sanctifier viditelný do 6″ vyřazen, smí před odstraněním zdarma provést jednu akci (kromě Fight) a změnit příkaz.',en:'Once per turning point, when a ready Sanctifier visible within 6″ is incapacitated, it can take one free action (not Fight) before removal and change its order.'},
'conversion-field':{cs:'Když střílí nepřítel dál než 6″ od tohoto operativce na Sanctifiera do 6″ od něj, Save toho Sanctifiera se zlepší o 1.',en:'When an enemy more than 6″ from this operative shoots a Sanctifier within 6″ of it, that Sanctifier’s Save improves by 1.'},
medikit:{cs:'1 AP: Sanctifier v dosahu kontroly získá zpět až 2D3 zranění. Ne v dosahu nepřítele.',en:'1 AP: a Sanctifier in control range regains up to 2D3 lost wounds. Not in enemy control range.'},
'obelisk-node-control':{cs:'Při mission akcích, které vyžadují ovládání markeru, smí místo toho použít kontrolu z jednoho ze svých Obelisk Node. Operate Hatch může provést u poklopu do 1″ od Nodu.',en:'For mission actions that need marker control it can use control from one of its Obelisk Nodes; Operate Hatch works on hatches within 1″ of a Node.'},
'geomantic-disturbance':{cs:'1 AP: vyber viditelný bod na terénu do 8″. Každý operativec do 2″ od bodu hodí 2D6; je-li výsledek vyšší než jeho zbývající zranění, utrpí rozdíl. Ne s Conceal ani v dosahu nepřítele.',en:'1 AP: pick a visible point on terrain within 8″. Each operative within 2″ rolls 2D6; if higher than its remaining wounds it takes the difference. Not on Conceal or in enemy control range.'},
'canoptek-control':{cs:'1 AP, SUPPORT: vyber přátelského Canoptek operativce viditelného do 6″ (nebo v Matrixu). Ten smí hned zdarma provést akci za 1 AP (pohyb nejvýš 2″). Ne v dosahu nepřítele ani při counteract.',en:'1 AP, SUPPORT: a friendly Canoptek visible within 6″ (or in the Matrix) immediately takes a free 1 AP action, moving at most 2″. Not in enemy control range or while counteracting.'},
'molecular-breach':{cs:'1 AP, SUPPORT: vyber přátelského Canoptek Circle operativce viditelného do 6″ (nebo v Matrixu). Jeho příští pohyb místo chůze: je odstraněn a postaven do vzdálenosti Move (3″ při Dash). Ne v dosahu nepřítele.',en:'1 AP, SUPPORT: a friendly Canoptek Circle operative visible within 6″ (or in the Matrix); its next move becomes remove-and-set-up within its Move (3″ for Dash). Not in enemy control range.'},
overcharge:{cs:'1 AP: vyber jiného přátelského Canoptek operativce do 3″ (nebo v Matrixu). Do konce jeho příští aktivace má +1 APL. Ne v dosahu nepřítele.',en:'1 AP: another friendly Canoptek within 3″ (or in the Matrix) gets +1 APL until the end of its next activation. Not in enemy control range.'},
'cranial-overload':{cs:'1 AP: vyber nepřítele viditelného do 3″ (nebo v Matrixu). Do konce jeho příští aktivace má −1 APL. Ne v dosahu nepřítele.',en:'1 AP: an enemy visible within 3″ (or in the Matrix) gets −1 APL until the end of its next activation. Not in enemy control range.'},
reanimate:{cs:'Jednou za turning point: když by byl jiný přátelský Canoptek Circle operativec do 6″ vyřazen, přežije s 1 zraněním a po akci zdarma provede Dash. Oběma se sníží APL o 1 do konce příští aktivace.',en:'Once per turning point, when another friendly Canoptek Circle operative within 6″ would be incapacitated it survives with 1 wound and takes a free Dash after the action; both get −1 APL next activation.'},
'nanoscarab-beam':{cs:'1 AP: přátelský Canoptek Circle operativec viditelný do 6″ (nebo v Matrixu) získá zpět až 3D3 zranění. Nejde na toho, na kom byl v tomto turning pointu použit Reanimate. Jednou za turning point.',en:'1 AP: a friendly Canoptek Circle operative visible within 6″ (or in the Matrix) regains up to 3D3 wounds. Not on one that was just reanimated. Once per turning point.'},
'aggressive-defence':{cs:'Když ho vyřadí nepřítel do 2″, hoď před odstraněním D3. Při výsledku podle karty nepřítel utrpí zranění.',en:'If an enemy within 2″ incapacitates it, roll a D3 before removal; on the card’s trigger result that enemy takes damage.'},
'expendable-construct':{cs:'Při vyřazení se ignoruje pro Kill op soupeře, pro počet operativců a pro podmínky vítězství, které sledují útěk, přežití nebo vyřazení.',en:'Ignored for the opponent’s Kill op, for starting operative counts, and for victory conditions about escaping, surviving or being incapacitated.'},
'a-ceaseless-scuttling':{cs:'Strategic gambit po 1. kole: máš-li méně než 3 nevyřazené Warriory, postav dalšího připraveného s Conceal v drop zone.',en:'Strategic gambit after turning point 1: with fewer than 3 Warriors left, set up another ready one with Conceal in your drop zone.'},
'weapon-sentinel':{cs:'S Conceal nesmí při výběru cíle využít Light terén jako kryt (cover save mu zůstává).',en:'On Conceal it cannot use Light terrain for cover when targets are selected (it keeps its cover save).'},
steadfast:{cs:'Při určování kontroly markeru smí považovat své APL za 3.',en:'When determining marker control it may treat its APL as 3.'}
};
const NAMEKEY=[];let NAMES=null;
function buildNames(){const out=[],csK=LOCA.cs||{},enK=LOCA.en||{},keys=new Set([...Object.keys(csK),...Object.keys(enK)]);
for(const k of keys){const p=k.split('.');if(p.length!==2||(p[0]!=='ploy'&&p[0]!=='eq'))continue;const dk=k+'.d';if(csK[dk]===undefined&&enK[dk]===undefined)continue;
const id=p[0]+':'+p[1];TIPS[id]={key:k,cs:csK[dk]!==undefined?csK[dk]:enK[dk],en:enK[dk]!==undefined?enK[dk]:csK[dk]};for(const L2 of[csK,enK])if(L2[k])out.push([L2[k].toLowerCase(),id]);}
out.sort((a,b)=>b[0].length-a[0].length);return out;}
const isLetter=c=>c.toLowerCase()!==c.toUpperCase();
function tipScan(root){if(!root||!root.querySelectorAll)return;if(!NAMES)NAMES=buildNames();
for(const el of root.querySelectorAll('button,span,b,div,td')){if(el.dataset.tip||el.children.length)continue;let t=el.textContent.trim().toLowerCase();while(t&&'✓✔○◐● '.includes(t[0]))t=t.slice(1);if(!t||t.length>80)continue;
for(const[n,id]of NAMES){if(t.startsWith(n)&&(t.length===n.length||!isLetter(t[n.length]))){el.dataset.tip=id;break;}}}}
function tipData(el){const k=el.dataset.tip,d=TIPS[k];if(!d)return null;const L0=(LOCA[LANG]||{}),title=el.dataset.t||(d.key?(L0[d.key]||(LOCA.en||{})[d.key]):cap(k));return{title,cs:d.cs,en:d.en};}
function wrLabel(r){const n=cap(r.id),x=r.x;if(x===undefined)return n;if(r.id==='range'||r.id==='blast'||r.id==='torrent')return n+' '+x+'″';if(r.id==='lethal')return n+' '+x+'+';return n+' '+x;}
function mkTag(key,label,team){const s=document.createElement('span');s.className='wtag '+(team?'team':'gen');s.dataset.tip=key;s.dataset.t=label;if(team){s.dataset.s='★ ';const c=TEAMC[team]||'#e3b341';s.style.setProperty('--tc',c);s.style.background=rgba(c,0.16);}return s;}
function teamOf(o){return(typeof TEAMS_OF!=='undefined'&&TEAMS_OF[o.owner])||null;}
function upgradeCard(card,o){const team=teamOf(o),rows=card.querySelectorAll('tr');
o.weapons.forEach((w,i)=>{const tr=rows[i+1];if(!tr||!tr.children[5])return;const c=tr.children[5];c.textContent='';for(const r of(w.wr||[])){const tm=WRT[r.id]?WRT[r.id]:null;c.appendChild(mkTag(r.id,wrLabel(r),tm));}});
const def=team&&TEAMDEFS[team]?TEAMDEFS[team].operatives.find(x=>x.id===o.typeId):null;
if(def){const ids=[];for(const id of(def.rules||[]))ids.push([id,'r']);for(const id of(def.actions||[]))ids.push([id,'a']);
const sec=document.createElement('div');sec.className='abl';const lab=document.createElement('div');lab.className='abh';lab.textContent=T2('Pravidla operativce a týmu','Operative and team rules');sec.appendChild(lab);
for(const[id,k]of ids)sec.appendChild(mkTag(id,cap(id)+(k==='a'?' ⚡':''),team));
for(const id of(TEAMDEFS[team].factionRules||[]))sec.appendChild(mkTag(id,cap(id),team));
const lg=document.createElement('div');lg.className='abk';lg.textContent=T2('★ = pravidlo tohoto týmu · ⚡ = akce · bez hvězdy = obecné pravidlo zbraně','★ = rule of this team · ⚡ = action · no star = generic weapon rule');sec.appendChild(lg);card.appendChild(sec);}}
const _cardEl=cardEl;cardEl=function(o){const card=_cardEl(o);try{upgradeCard(card,o);}catch(e){}return card;};
const st=document.createElement('style');
st.textContent='.wtag{display:inline-block;margin:1px 4px 2px 0;padding:0 7px;border:1px solid #7aa7c7;border-radius:3px;font:600 12px/18px var(--hd);letter-spacing:.05em;text-transform:uppercase;color:#cfe3f2;background:rgba(122,167,199,.12);cursor:help;white-space:nowrap}'
+'.wtag::before{content:attr(data-t)}.wtag.team{border-color:var(--tc);color:var(--tc);border-width:1px 1px 1px 3px}.wtag.team::before{content:attr(data-s) attr(data-t)}'
+'.abl{padding:6px 12px 8px;border-top:1px solid var(--line)}.abh{font-family:var(--hd);letter-spacing:.1em;text-transform:uppercase;color:var(--dim);font-size:12px;margin-bottom:4px}.abk{font-size:11px;color:var(--dim);margin-top:4px}'
+'.wp td.r{white-space:normal}'
+'#ordq{position:fixed;inset:0;z-index:45;display:none;align-items:center;justify-content:center;background:rgba(0,0,0,.55)}'
+'.oq-box{width:min(680px,94vw);background:rgba(16,18,21,.98);border:1px solid var(--line);border-top:6px solid var(--c,var(--acc));padding:26px 30px 22px;box-shadow:0 20px 70px rgba(0,0,0,.8);text-align:center}'
+'.oq-h{font-family:var(--hd);font-size:38px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;line-height:1.1}.oq-s{font-family:var(--mono);color:var(--dim);font-size:13px;margin:6px 0 16px}'
+'.oq-q{font-family:var(--hd);font-size:22px;letter-spacing:.08em;text-transform:uppercase;color:var(--c,var(--acc));margin-bottom:14px}'
+'.oq-row{display:grid;grid-template-columns:1fr 1fr;gap:14px}.oq-b{padding:18px 14px;font-size:30px;line-height:1.1;text-align:center;border-left-width:6px}.oq-b small{display:block;margin-top:8px;font-family:var(--body);font-size:14px;letter-spacing:0;text-transform:none;font-weight:400;color:var(--dim)}'
+'.oq-b.engage{background:var(--c,var(--acc));color:#0c0d0f}.oq-b.engage small{color:#1b1b1b}.oq-x{margin-top:16px;font-size:15px}';
document.head.appendChild(st);
const pop=()=>document.getElementById('gloss');
document.addEventListener('mouseover',e=>{const tg=e.target;if(!tg||!tg.closest||tg.closest('.term'))return;const el=tg.closest('[data-tip]');if(!el)return;const d=tipData(el),p=pop();if(!d||!p)return;
p.innerHTML='';p.appendChild(E('div','g-t',d.title));p.appendChild(E('div','g-cs',d.cs));p.appendChild(E('hr'));p.appendChild(E('div','g-en',d.en));p.style.display='block';
const r=el.getBoundingClientRect(),pw=p.offsetWidth,ph=p.offsetHeight,x=Math.min(innerWidth-pw-8,Math.max(8,r.left));let y=r.bottom+6;if(y+ph>innerHeight-8)y=Math.max(8,r.top-ph-6);p.style.left=x+'px';p.style.top=y+'px';});
const oq=document.createElement('div');oq.id='ordq';document.body.appendChild(oq);
function ordClose(){oq.style.display='none';oq.innerHTML='';}
function ordOpen(id){const o=S.operatives[id];if(!o)return false;const acts={};for(const a of legalActions(S,geo))if(a.type==='activate'&&a.operativeId===id)acts[a.order]=a;if(!acts.engage&&!acts.conceal)return false;
oq.innerHTML='';const box=E('div','oq-box');box.style.setProperty('--c',(OWN[o.owner]||{}).c||'#f47d44');box.appendChild(E('div','oq-h',o.name));
box.appendChild(E('div','oq-s','APL '+o.apl+' · '+loc('stat.move')+' '+o.move+'″ · '+loc('stat.save')+' '+o.save+'+ · '+loc('stat.wounds')+' '+o.wounds+'/'+o.maxWounds));
box.appendChild(E('div','oq-q',T2('Jaký příkaz dáš operativci?','Which order will you give this operative?')));const row=E('div','oq-row');
for(const ord of['engage','conceal']){if(!acts[ord])continue;const b=document.createElement('button');b.className='oq-b '+ord;b.dataset.tip=ord;b.dataset.t=loc('order.'+ord);b.appendChild(E('span','',loc('order.'+ord)+(ord==='engage'?' (E)':' (C)')));
b.appendChild(E('small','',ord==='engage'?T2('Smí střílet, nabíjet a protiakcí. Je plně viditelný cíl.','Can shoot, charge and counteract. A fully targetable operative.'):T2('Nesmí střílet ani nabíjet. V krytu není platným cílem.','No shooting or charging. Not a valid target while in cover.')));
b.onclick=()=>{ordClose();selOp=id;doApply(acts[ord]);};row.appendChild(b);}
box.appendChild(row);const x=document.createElement('button');x.className='ghost oq-x';x.textContent=T2('Zrušit (Esc)','Cancel (Esc)');x.onclick=ordClose;box.appendChild(x);oq.appendChild(box);oq.style.display='flex';return true;}
oq.onclick=e=>{if(e.target===oq)ordClose();};
addEventListener('keydown',e=>{if(oq.style.display!=='flex')return;const k=e.key;if(k==='Escape')ordClose();else if(k==='e'||k==='E'){const b=oq.querySelector('.oq-b.engage');if(b)b.onclick();}else if(k==='c'||k==='C'){const b=oq.querySelector('.oq-b.conceal');if(b)b.onclick();}});
const _doB=doApply;doApply=function(a,k){ordClose();return _doB(a,k);};
let od=null;cv.addEventListener('pointerdown',e=>{od=(e.button===0&&!e.ctrlKey)?[e.clientX,e.clientY]:null;});
cv.addEventListener('pointerup',e=>{if(!od)return;const mv=Math.abs(e.clientX-od[0])+Math.abs(e.clientY-od[1]);od=null;if(mv>6)return;
if(mode!=='game'||PG||!S||S.phase!=='firefight'||S.current||S.fight||S.react||S.blazePend||S.rally||pend||smokeMode||nodeMode||mdrag||clickPrev)return;
const q=ground(e);let hit=null;for(const o of Object.values(S.operatives))if(!o.removed&&o.placed!==false&&Math.hypot(q[0]-o.pos.x,q[1]-o.pos.y)<=o.baseMm/2/25.4+0.45)hit=o;
if(hit&&hit.owner===S.active)ordOpen(hit.id);});
const roots=['panel','cardL','cardR','eqbar','ordq'];let gp=false;const run=()=>{gp=false;for(const id of roots)tipScan(document.getElementById(id));};
const mo=new MutationObserver(()=>{if(!gp){gp=true;requestAnimationFrame(run);}});for(const id of roots){const r=document.getElementById(id);if(r)mo.observe(r,{childList:true,subtree:true});}run();
window.__ui12={tipScan,tipData,upgradeCard,ordOpen,ordClose,mkTag,TIPS,wrLabel};
})();
