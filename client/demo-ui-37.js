// RULES TAB "MISSIONS", MORE STRUCTURED (build 158). demo-ui-33 builds the sections of this tab as a few long blocks (all crit ops of one pack in one block, four tac ops of one archetype in one block); the renderer of demo-ui-24 shows every section as one block with a title and a list of lines.
// This file wraps the function of the tab AFTER demo-ui-33 / 34 / 38 and rebuilds the list of sections WITHOUT touching the texts of those files:
//   - the old block "Iniciativa a karty" becomes four explained sections (how a game of Approved Ops goes, initiative and the cards, primary op and points, glossary of the words used on the cards),
//   - every crit op and every tac op has its OWN section (title "Crit op 2026 · 7. SIGNAL PULSE", "Tac op 2025 · Recon · FLANK"), its sentences are separate lines labelled Pravidlo / Akce / Omezení / Body (VP) / Odhalení,
//   - before the cards of each pack there is a short overview (archetype: card - in a nutshell),
//   - the pack of Joint Ops from Nemesis Operatives (four missions) is added as rules text: the engine does not play these missions yet (they need maps with the positions of the markers, which are only pictures in the PDF).
//   - typos of demo-ui-33 are fixed on the fly ("Nejýš" -> "Nejvýš", "ob%řadní", "seekeeři", "dřívejší").
// If anything in this file throws, the tab shows the original sections (try / catch around everything).
(()=>{
const A=window.__ui24,U=window.__ui33;
if(!A||!A.TABS)return;
const mt=A.TABS.find(x=>x[0]==='missions');if(!mt)return;
const prev=mt[2];
const fix=s=>String(s).replace(/Nejýš/g,'Nejvýš').replace(/ob%řadní/g,'obřadní').replace(/seekeeři/g,'seekeři').replace(/dřívejší/g,'dřívější');
const CAP='A-ZÁČĎÉĚÍŇÓŘŠŤÚŮÝŽ';
function splitSent(str){str=fix(str);const re=new RegExp('([^\\d\\s])([.!?])\\s+(?=['+CAP+'])','g');return str.replace(re,(m,a,b,off)=>{const head=str.slice(0,off+1);if(/(např|tzv|tj|atd|tzn)$/.test(head))return m;return a+b+'\u0001';}).split('\u0001').map(x=>x.trim()).filter(Boolean);}
const isAct=x=>/^[A-Z][\w &'\-]{2,40} \(\d(?:-\d)? AP\):/.test(x);
const isLimit=x=>/^(Ne v |Ne ve |Ne s |Ne u |Nelze |Nesmí )/.test(x);
function ruleLines(text,vpLabel){const out=[];const parts=String(text).split(/\s+VP:\s+/);const body=parts[0],vp=parts.slice(1).join(' VP: ');
for(const s of splitSent(body))out.push((isAct(s)?'Akce — ':isLimit(s)?'Omezení — ':'Pravidlo — ')+s);
if(vp)for(const s of splitSent(vp))out.push((vpLabel||'Body (VP)')+' — '+s);return out;}
const titleCase=n=>{const t=U&&U.TAC&&U.TAC.find(x=>x.n.toUpperCase()===n.trim().toUpperCase());return t?t.n:n.trim().toLowerCase().replace(/\b\w/g,c=>c.toUpperCase());};
// ---- explanatory sections of Approved Ops ----
const HOW=['Approved Ops je hra pro dva hráče na 4 turning pointy (TP). Každý hráč bodů získává ze tří „opů“: crit op (společná mise na mapě, hraje ji oba hráči), kill op (body za vyřazené nepřátele) a tac op (tajná karta, kterou si hráč vybral podle archetypu svého týmu).',
'Z každého opu lze získat nejvýš 6 VP. Vítězí hráč s nejvíc VP; shoda je remíza.',
'1. Příprava bojiště — každý hráč vybere kill team, určí se killzone a rozložení terénu, jeden společný crit op a umístění objective markerů. Roll-off rozhodne, kdo má initiative; ten vybere drop zónu, soupeř dostane druhou a kartu Re-roll initiative.',
'2. Výběr operativců — každý tajně vybere operativce a až čtyři druhy equipmentu (každý druh jen jednou) a pak je obě strany odhalí současně. Každý začíná s 2 CP a tajně si vybere svůj tac op.',
'3. Nasazení — nejdřív se střídavě po jednotlivých kusech rozmístí equipment, který se staví před bitvou (žebříky apod.), pak se střídavě nasazují třetiny týmu (zaokrouhleno nahoru). Operativci stojí celí v drop zóně s orderem Conceal.',
'4. Hra — v každém TP se nejdřív rozhodne o initiative (viz sekce o iniciativě), pak běží Strategy phase a Firefight phase jako v Preliminary Ops. V prvním TP si každý navíc tajně zvolí primary op.',
'5. Konec — po čtvrtém TP. Pokud má jeden hráč v killzone nulu operativců, druhý dohraje zbylé TP sám. Poté se odhalí primary opy a počítá se bonus.'];
const INI=['Na začátku každého TP (i prvního) oba hodí kostkou. Remízy se nepřehazují.',
'Počínaje poraženým hráčem se střídavě buď zahraje karta initiative, nebo se pasuje; končí se po dvou pasech za sebou. Pravidla kill teamu, která roll-off ovlivňují, se použijí před kartami (začíná ten, kdo prohrává).',
'Karta +1/−1, +2/−2 nebo +3/−3 změní výsledek hodu nahoru nebo dolů; výsledek se smí dostat nad 6 i pod 1. Příklad: padla 5 a hraješ kartu +2/−2: výsledek bude 3 nebo 7.',
'Re-roll přehodí tvůj hod. Pokud jsi ho už upravil kartami, nový hod nahradí všechny dřívější úpravy.',
'Vítěz roll-offu rozhodne, kdo má initiative. Při remíze vyhrává ten, kdo initiative zrovna nemá.',
'Poražený roll-offu (ne hráč bez initiative) dostane kartu rovnou číslu TP: ve 2. TP kartu +2/−2, ve 3. TP +3/−3. Ve 4. TP žádnou. Hráč, který na začátku dostal druhou drop zónu, má od začátku navíc kartu Re-roll.'];
const PRIM=['V prvním TP je výběr primary opu povinný Strategic gambit: každý hráč tajně vybere jeden ze svých tří opů (crit, kill nebo tac).',
'Na konci bitvy se volby odhalí. Z vybraného opu získáš navíc polovinu bodů, které jsi z něj získal, zaokrouhleno nahoru. Příklad: z tac opu máš 5 VP a je to tvůj primary op: dostaneš dalších 3 VP.',
'Strop 6 VP platí pro každý op zvlášť (před bonusem). Maximum jednoho hráče je tedy 3 × 6 VP plus bonus.',
'Primary op i tac op jsou před odhalením tajné. U většiny tac opů karta říká, kdy se odhalí (řádek „Odhalení“).'];
const GLOS=['Turning point (TP) — jedno kolo hry: Strategy phase a Firefight phase. Hra má čtyři.',
'Strategic gambit — akce, kterou hráč provede ve fázi Strategy. Hráči se střídají v gambitech nebo pasují; hra pokračuje, až když pasují oba po sobě.',
'Territory a centreline — každý hráč má polovinu desky jako své území; hranice je centerline. Drop zóna je část území. „Celý v území“ znamená, že celá základna leží v jeho polovině.',
'Objective marker a mission marker — objective markery jsou na desce od začátku (jeden u každého hráče a jeden uprostřed). Mission markery (Flare Site, Device, Banner...) polože hráči během hry.',
'Control a contest — operativec marker kontestuje, je-li v jeho control range (do 1″). Marker ovládáš, má-li tvůj tým v control range vyšší součet APL než soupeř.',
'Control range operativce — okruh 1″ kolem jeho základny. „Mimo control range nepřátel“ znamená, že v něm není žádný nepřátelský operativec.',
'„Ignorovaný pro kill op“ — operativec, jehož vyřazení se do kill opu nepočítá. V datech hry zatím žádný takový není.',
'Strop za TP — „nejvýš 2 VP za TP“ znamená, že z dané karty za jeden turning point nedostaneš víc než 2 VP, i když by podmínky splnily víc věcí.',
'Odhalení — okamžik, kdy musíš soupeři ukázat, jaký tac op máš. Většinou je to poprvé, co provedeš akci karty nebo z ní získáš VP, nebo konkrétní gambit.'];
// ---- Joint Ops pack of Nemesis Operatives (rules text only) ----
const JOINT=[['Joint Ops (Nemesis Operatives) · jak se hraje',['Zatím jen text pravidel. Hra tyto čtyři mise nehraje: potřebují mapy s polohou markerů a drop zón, které jsou v PDF jen jako obrázky. Základní tři mise Joint Ops (Breach, Sabotage, Escape) ve hře jsou.',
'Hráč nebo hráči proti NPO (neherním operativcům), které řídí pravidla. Při spolupráci jste stále jeden hráč: CP a výběr equipmentu se dělí.',
'Výběr: jeden kill team. Používá-li se Nemesis operativec, vybere se méně dalších operativců podle jeho velikosti. Až čtyři druhy equipmentu dohromady (ne na hráče) a 2 CP dohromady.',
'NPO nemají CP a nemohou counteractovat. Vyberou se karty NPO podle stejného klíčového slova (allegiance). Počet NPO při nasazení se určuje body: každá mise má tabulku podle velikosti Nemesis NPO (žádný / S / M / L). Nevyužité body jdou do zásoby NPO Reinforcements.',
'V kroku Initiative hodí jednu kostku za hráče a jednu za NPO. Vyhrají-li NPO, vždy si initiative vezmou. V prvním TP má initiative vždy hráč.',
'Aktivace NPO: balíček karet 1–13, tajný, karty se losují bez vracení. Při každé aktivaci NPO se losuje, i když jsou všichni NPO vyčerpaní (karta může mít jiný efekt). V kroku Ready a při vyčerpání balíčku se všechny karty zamíchají. Nelze-li kartu provést, aktivace se přeskočí.',
'Nemesis NPO smí být aktivován nejvýš dvakrát za TP a nejvýš 12″ za TP. Hráčův Nemesis operativec se smí aktivovat podruhé až po vyčerpání ostatních a také za TP nesmí jít dál než 12″ a spotřebovat víc než 5 AP.',
'Threat principle — kde pravidla nerozhodnou, NPO volí možnost, která je pro hráče nejhorší (nejvíc ohrožuje splnění mise); při dalším nerozhodnutí se losuje.',
'Kampaň je volitelná: výsledek mise určuje další misi (tabulka je u každé mise).']],
['Joint Ops 01 · Erosion of Power',['Příběh: průzkumný úder na zásobovací uzly nepřítele.',
'NPO: Nemesis NPO (je-li) v drop zóně NPO, ostatní v území NPO. Startovní body NPO: žádný Nemesis 15, S 11, M 8, L 5.',
'Reinforcements: jako NPO gambit v každém TP po prvním přidej D3 bodů do zásoby a nasaď posily. Posila je ready, s orderem Conceal a dotýká se okraje NPO.',
'Akce — Sabotage Nexus (1 AP, jen hráčští operativci mimo Nemesis): objective marker, který aktivní operativec ovládá, je do konce TP sabotovaný. Provede-li se tato akce potřetí v jednom TP, hráči získají 1 Sabotage bod.',
'Sabotage bod: při losování karty NPO ho lze utratit a kartu zahodit bez provedení (aktivace NPO se přeskočí).',
'Omezení — Ne v 1. TP, v control range nepřítele ani u markeru, který už je v tomto TP sabotovaný.',
'Karty NPO: 1–8 aktivuj jednoho NPO (ne Nemesis). 9–10 přidej 1 bod do zásoby a nasaď posily. 11–13 aktivuj Nemesis NPO (APL 3).',
'Konec: po 4. TP. Za každé provedení Sabotage Nexus 1 VP.',
'Výsledek a další mise: 7–9 VP velké vítězství → 04 Strongpoint Assault (útok). 5–6 malé vítězství → 02 Outmanoeuvre. 3–4 malá prohra → 03 Ambush. 0–2 velká prohra → 04 Strongpoint Assault (obrana).']],
['Joint Ops 02 · Outmanoeuvre',['Příběh: obkličovací úder, který má přeříznout únikovou cestu nepřítele.',
'NPO: jako v Erosion of Power. Startovní body: žádný Nemesis 14, S 10, M 8, L 5. Posily D3 bodů za TP po prvním.',
'Rezerva — polovina operativců hráčů je při nasazení odložena stranou (outflank). Aktivuje-li se takový operativec v 1. TP, je okamžitě vyčerpán.',
'Outflank — jako Strategic gambit ve 2. TP hráči zvolí neutrální okraj jako outflank okraj. Z killzone se odebere objective marker v území hráčů nejblíž tomuto okraji. Od té doby se aktivovaný outflank operativec nasadí s libovolným orderem celý v území hráčů se základnou na outflank okraji a aktivace pokračuje.',
'Karty NPO: 1–8 aktivuj jednoho NPO. 9: ovládají-li hráči aspoň jeden objective marker, odeber 1 bod ze zásoby (je-li), jinak jeden přidej (posily se ještě nenasazují); pak aktivuj jednoho NPO. 10 přidej 1 bod a nasaď posily. 11–13 aktivuj Nemesis NPO (APL 3).',
'Konec: na konci libovolného TP po třetím mohou hráči bitvu ukončit. Výsledek podle markerů, které hráči ovládají nebo kontestují.',
'Výsledek a další mise: ovládají dva markery a kontestují třetí → vítězství → 04 Strongpoint Assault (útok). Ovládají dva a třetí nekontestují → malá prohra → 01 Erosion of Power. Ovládají nejvýš jeden → velká prohra → 03 Ambush.']],
['Joint Ops 03 · Ambush',['Příběh: plánovaný odsun se rozpadl a nepřátelé se sbíhají; je třeba vyslat signál a prorazit ven.',
'NPO: Nemesis NPO (je-li) se dotýká okraje NPO, ostatní v území NPO. Startovní body: žádný Nemesis 13, S 9, M 7, L 5. Posily: jako NPO gambit v každém TP po prvním 1 bod, nebo D3 bodů, byla-li provedena akce Coordinate Extraction.',
'Ambush Advantage — NPO, který střílí nebo bojuje ve stejném TP, ve kterém byl nasazen, má zbraně s pravidlem Accurate 1.',
'Akce — Coordinate Extraction (1 AP, jen hráčští operativci mimo Nemesis): náhodně se určí únikový okraj killzone (mimo okraje hráčů).',
'Omezení — Ne v 1. TP, v control range nepřítele, bez ovládání objective markeru ani pokud už byla v bitvě provedena.',
'Útěk — je-li únikový okraj určen, hráčský operativec, který je celý v území NPO a přejde okraj aspoň částí základny, je odebrán z killzone jako uprchlý.',
'Karty NPO: 1–7 aktivuj jednoho NPO. 8–9 přidej 1 bod (2, byla-li provedena akce) a nasaď posily. 10–11 aktivuj Nemesis NPO (APL 2). 12–13 aktivuj Nemesis NPO (APL 3).',
'Konec: když je každý hráčský operativec vyřazen nebo uprchl. Počítá se podíl uprchlých.',
'Výsledek a další mise: tři čtvrtiny a víc uprchlých → velké vítězství → 02 Outmanoeuvre. Polovina a víc → malé vítězství → 01 Erosion of Power. Méně než polovina → velká prohra → 04 Strongpoint Assault (obrana).']],
['Joint Ops 04 · Strongpoint Assault',['Příběh: opevněné místo, k němuž je nutné doprovodit dvě zbraně na pozice, zatímco obránci to brání.',
'NPO: startovní body žádný Nemesis 13, S 9, M 7, L 5. Posily: D3 bodů jako NPO gambit v každém TP po prvním.',
'Útok / obrana — hráči mají roli Offence nebo Defence (podle předchozí mise; v samostatné hře volba nebo náhoda), NPO mají opačnou. Obránci se nasazují celí v obranné drop zóně. Útočníci mohou kteroukoli část odložit do rezervy; aktivovaný operativec z rezervy se nasadí s libovolným orderem celý v drop zóně útočníka a aktivace pokračuje.',
'Posily NPO se nasazují jako ready s orderem Conceal: útočníci v drop zóně útočníka, obránci celí v oblasti Base a s obranným okrajem v control range.',
'Safeguard Munition Routes — dva objective markery začínají na místech označených 1. Na konci každého TP může útočník marker, který ovládá, posunout na další místo (1→2→3). Obránce může marker, který ovládá, posunout na předchozí místo (3→2→1). NPO pro threat principle upřednostňují kontestování markeru, který nemají v držení.',
'Karty NPO: 1–7 aktivuj jednoho NPO. 8–9 přidej 1 bod a nasaď posily podle role. 10–11 aktivuj Nemesis NPO (APL 2). 12–13 aktivuj Nemesis NPO (APL 3); pokud už se tento TP aktivoval dvakrát, přidej místo toho 1 bod.',
'Konec: po 5. TP. Hodnotí se poloha markerů.',
'Výsledek (útok / obrana): aspoň jeden marker na místě 3 → velké vítězství / velká prohra (konec kampaně). Žádný na 3, ale oba na 2 → malá prohra → 02 Outmanoeuvre / malé vítězství → 03 Ambush. Žádný na 3 a nejvýš jeden na 2 → velká prohra → 01 Erosion of Power / velké vítězství → 01 Erosion of Power.']]];
const overview=(year)=>{if(!U||!U.TAC)return null;const items=[];for(const arch of['Recon','Seek & Destroy','Security','Infiltration']){const list=U.TAC.filter(x=>x.pack===year&&x.arch===arch);if(!list.length)continue;items.push(arch+' ('+list.length+' karet): '+list.map(x=>x.n+' — '+fix(x.s||'')).join(' · '));}
return items.length?['Tac opy '+year+' · přehled ('+U.TAC.filter(x=>x.pack===year).length+' karet)',['Každý tým má archetypy (Infiltration, Recon, Security, Seek & Destroy) a tajně vybere jeden tac op z karet svého archetypu.',...items]]:null;};
function restructure(secs){const out=[],doneOv={};
for(const sec of secs){const title=String(sec[0]),items=sec[1];
 if(title==='Iniciativa a karty (Approved Ops)'){out.push(['Approved Ops · jak hra probíhá',HOW],['Approved Ops · iniciativa a karty initiative',INI],['Approved Ops · primary op a body',PRIM],['Approved Ops · slovníček pojmů z karet',GLOS]);continue;}
 let m=/^Crit opy (\d{4})$/.exec(title);
 if(m){const yr=m[1];let intro=[],cur=null,groups=[];for(const it of items){if(/^▸ /.test(it)){cur={name:it.slice(2).trim(),text:''};groups.push(cur);}else if(cur)cur.text+=(cur.text?' ':'')+it;else intro.push(it);}
  out.push(['Crit opy '+yr+' · přehled',[...intro.flatMap(splitSent),'Crit op je jeden pro oba hráče: oba plní stejnou misi a body za ni dostává každý zvlášť. Crit opy 1 až 3 platí v obou balíčcích stejně.','Každá karta má stejnou stavbu: pravidlo hry (Pravidlo), akce, které operativec provádí za AP (Akce), omezení akcí (Omezení) a způsob získání bodů (Body).']]);
  for(const g of groups)out.push(['Crit op '+yr+' · '+g.name,ruleLines(g.text,'Body (VP)')]);continue;}
 m=/^Tac opy (\d{4}) · (.+)$/.exec(title);
 if(m&&!/poznámky/.test(title)){const yr=+m[1],arch=m[2];if(!doneOv[yr]){doneOv[yr]=1;const ov=overview(yr);if(ov)out.push(ov);}
  let cur=null,cards=[];for(const it of items){if(/^▸ /.test(it)){cur={name:titleCase(it.slice(2)),lines:[]};cards.push(cur);}else if(cur)cur.lines.push(it);}
  for(const c of cards){const t=U&&U.TAC&&U.TAC.find(x=>x.n===c.name&&x.pack===yr),L=['Archetyp — '+arch+(t&&t.s?' · v kostce: '+fix(t.s):'')];
   for(const ln of c.lines){const mm=/^(Odhalení|Pravidla|Akce|VP): ?(.*)$/.exec(ln);if(!mm){L.push(fix(ln));continue;}const body=mm[2];
    if(mm[1]==='Odhalení')L.push('Odhalení (kdy ukážeš kartu soupeři) — '+fix(body));
    else if(mm[1]==='Pravidla')for(const s of splitSent(body))L.push('Pravidlo — '+s);
    else if(mm[1]==='Akce')for(const s of splitSent(body))L.push((isAct(s)?'Akce — ':isLimit(s)?'Omezení — ':'Akce — ')+s);
    else for(const s of splitSent(body))L.push('Body (VP) — '+s);}
   out.push(['Tac op '+yr+' · '+arch+' · '+c.name.toUpperCase(),L]);}
  continue;}
 if(m&&/poznámky/.test(title)){const L=[];for(const it of items)for(const s of splitSent(it))if(!/Recon karty tohoto balíčku zatím chybí/.test(s)&&!/jsou ve zdroji dostupné jen výše uvedené karty/.test(s))L.push(s);out.push(['Tac opy '+m[1]+' · výklady a výjimky',L]);continue;}
 out.push([title,Array.isArray(items)?items.map(fix):items]);}
for(const j of JOINT)out.push(j);return out;}
mt[2]=()=>{let secs;try{secs=prev();}catch(e){secs=[];}
 try{return restructure(secs);}catch(e){return secs;}};
window.__ui37={restructure,splitSent};
})();
