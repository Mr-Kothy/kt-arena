# KT Arena - rules inventory (v0.2)

Zdroj: Kill Team 3rd edition, texty z Wahapedie (stav prosinec 2026). Pravidla jsou shrnuta vlastními slovy; originální znění zůstává ve zdrojových PDF. Kód se píše až po odsouhlasení tohoto přehledu.

## 0. Stav zdrojů

| Zdroj | Stav |
|---|---|
| Core Rules | přečteno |
| Appendix (weapon rules, game sequence, tokeny) | přečteno |
| Universal Equipment | přečteno |
| Killzones (terén, Volkus, Gallowdark, Tomb World) | přečteno z větší části (Bheta-Decima, Armageddon, close quarters zbývá) |
| The Missions (Preliminary, Joint Ops, Multiplayer) | přečteno |
| Nemesis Operatives | přečteno z větší části (Ambull a Archivist pack jen přehledově) |
| Sanctifiers, Canoptek Circle | frakční pravidla, ploys, equipment přečteny; DATACARDY CHYBÍ (v PDF jsou jen obrázky) |
| Approved Ops 2025 a 2026 | text přečten a shrnut v sekci 8a; zda je který kus naprogramovaný ve hře, tento dokument neříká (nezkontrolováno) |

Otevřený problém: datacardy operativů (APL, Move, Save, Wounds, zbraně, speciální pravidla operativů) nejsou v PDF jako text. Bude nutné je dodat jako text nebo přepsat z obrázků.

## 1. Architektura enginu (shrnutí)

- Čisté jádro bez grafiky: `GameState` + `applyAction(state, action)` + `getLegalActions(state)`.
- Pravidla jako pluginy napojené na hooky; data týmů, zbraní, ploys, misí a killzón jako JSON s verzí rulesetu.
- N hráčů od začátku (Multiplayer Ops, Nemesis Ops, Joint Ops).
- Ruleset jako vyměnitelný balík (KT3 první).
- Zápis událostí (replay, undo), seedované kostky.

## 2. Struktura bitvy

1. Set up the battle: výběr týmů, mise, terén, roll-off, objective markery, drop zones.
2. Select operatives: tajný výběr operativ a až 4 equipment (každá volba max 1x), každý hráč +2 CP.
3. Set up operatives: střídavě equipment, pak třetiny týmu; vždy uvnitř drop zone s orderem Conceal.
4. Play the battle: turning pointy (Strategy phase + Firefight phase).
5. End the battle: podle mise; vítěz podle VP.

### Strategy phase
- Initiative: v 1. TP určí mise, dále roll-off; vítěz rozhodne, kdo má iniciativu; při remíze rozhoduje ten, kdo ji minule neměl.
- Ready: každý hráč +1 CP; kdo nemá iniciativu v TP po prvním, +2 CP; všichni operativci ready.
- Gambit: střídání STRATEGIC GAMBIT / pass, dokud oba nepasují po sobě; každý gambit max 1x za TP.

### Firefight phase
- Střídavé aktivace ready operativců, začíná hráč s iniciativou.
- Aktivace: 1) order (Engage/Conceal), 2) akce za AP do výše APL, 3) expended.
- Stejnou akci nelze v jedné aktivaci provést dvakrát (action restrictions), minimální cena akce je 0 AP.
- Counteract: když jsou všichni tvoji operativci expended a soupeř má ready, můžeš expended operativu s Engage provést zdarma 1AP akci (ne Guard); max 2" pohybu; 1x za TP; není aktivace.

## 3. Akce

Univerzální: Reposition (1), Dash (1, 3", bez climb), Fall Back (2), Charge (1, +2", nesmí mít Conceal), Pick Up Marker (1), Place Marker (1), Shoot (1), Fight (1).
Další: Guard a Operate Hatch/Breach (close quarters killzony), Door Fight, Open Stockade Door (Volkus), mise a unique akce, volné akce.

Podmínky a omezení akcí si engine drží jako data (podmínka + efekt) u každé akce.

### Shoot (sekvence)
1. výběr zbraně (Atk = počet kostek), 2. validní cíl (Engage: viditelný; Conceal: viditelný a ne v krytu; žádný přátelský operativ v control range cíle), 3. hod útoku (úspěch >= Hit; 6 = crit; 1 = fail; obscured: zahodit 1 úspěch a críty jsou normal), 4. obrana (3 kostky; cover save = 1 normal automaticky), 5. blokování (normal blokuje normal; 2 normal blokují crit; crit blokuje cokoli), 6. neblokované úspěchy způsobí Normal/Crit Dmg; incapacitated se odstraní až po dokončení celé akce.

### Fight (sekvence)
Výběr nepřítele v control range, obě strany vyberou melee zbraň, hody současně, asistence zlepší Hit o 1 za každého asistujícího, poté střídavé rozhodování úspěchů: strike (zranění hned) nebo block (zruší neodehraný úspěch soupeře). Akce končí, když jedna strana vyřeší vše nebo je někdo incapacitated.

## 4. Klíčové principy (nutné v enginu)

- Základny (mm), měření od základny, zaokrouhlování přírůstků nahoru na palec.
- Control range = viditelné a do 1"; vzájemné.
- Cover: překážející terén v control range cíle, ne při vzdálenosti do 2" od aktivního operativu; nelze být současně v krytu a obscured stejným terénem (obránce volí).
- Obscured: překážející Heavy terén; ignoruje se část do 1" od kteréhokoli operativu.
- Intervening: targeting lines 1 mm z jakéhokoli bodu základny útočníka na všechny přivrácené části základny cíle; ve 3D při výškovém rozdílu.
- Visible: nepřerušená přímka z hlavy operativu.
- Damage: wounded < start, injured < polovina (Move -2", Hit zbraní o 1 horší); incapacitated, pak removed (mezi tím dovoleny některé volné akce).
- Caps: APL změny max -1/+1 od základní; Move nejméně 4"; minimální cena akce 0.
- Markery: objective 40 mm, ostatní 20 mm; kontrola podle součtu APL operativců v control range.
- Precedence: výslovné znění > designers commentary > ne-core > "cannot" > aktivní hráč > hráč s iniciativou.
- Re-roll: max 1x na kostku; kostka může být retained jen jednou (Accurate/Rending nelze stackovat).
- Pořadí: "would" pravidla před "is" pravidly při aktivaci i incapacitaci.

## 5. Weapon rules (Appendix)

Accurate x, Balanced, Blast x, Brutal, Ceaseless, Devastating x (i s dosahem), Heavy (omezení pohybu/střelby), Hot, Lethal x+, Limited x, Piercing x / Piercing Crits x, Punishing, Range x, Relentless, Rending, Saturate, Seek / Seek Light, Severe, Shock, Silent, Stun, Torrent x. Navíc týmové (např. Blaze u Sanctifiers) a Selection/Twinned/Paired u Nemesis builderu.

Engine je implementuje jako moduly s hooky (před/po hodu, při retain, při blokování, při zranění) a deterministickým pořadím řešení (hráč si může zvolit pořadí).

## 6. Ploys, gambity, equipment

- Command Re-roll (1 CP, firefight): přehodit 1 kostku útoku nebo obrany; dostupný všem.
- Strategy ploys jsou STRATEGIC GAMBIT; firefight ploys se používají jen ve Firefight phase; každý ploy max 1x za TP (kromě Command Re-roll); cena 1 CP, pokud není uvedeno jinak.
- Universal equipment: Ammo Cache, Razor Wire, Comms Device, Mines, Light Barricades (2), Heavy Barricade, Ladders (2), Portable Barricade (+ akce Move with Barricade), Utility Grenades (smoke, stun), Explosive Grenades (frag, krak), Breaching Charge.

## 7. Terén a killzony

Typy: Heavy, Light, Blocking, Vantage, Accessible, Insignificant, Exposed, Ceiling, Wall, Barred. Pohyb: climb (min 2" vertikálně; 1" horizontálně a 3" vertikálně dosah), drop (ignoruje 2"), jump (z Vantage nad 2", až 4" horizontálně).
Killzony: Volkus (strongholds, ruins, rubble) + upgrady Compound Siege (stockade, bunker, fire step) a Tyranid Infestation; Gallowdark a Tomb World (zdi, hatchway, breach point, teleport pad; close quarters); Bheta-Decima a Armageddon (zbývá přečíst).
Datový model terénu: featury složené z částí, každá s typy a stavem (např. otevřený/zavřený hatchway).
Nové typy z Approved Ops 2026 (Killzone: Hivesprawl): Electrified a Obscuring, viz sekce 8a.

## 8. Mise

- Preliminary Ops (PvP): kill op + crit op (Secure, Loot, Transmission), 4 TP.
- Joint Ops (solo/coop proti NPO): Breach, Sabotage, Escape (základní pack); rozšířený pack z Nemesis Operatives: Erosion of Power, Outmanoeuvre, Ambush, Strongpoint Assault s kampaňovým řetězením.
- Multiplayer Ops (3-4 hráči): pořadí hráčů místo iniciativy, elimination op + crit op.
- Nemesis Ops (PvP): Territorial Gains, Flanking Strike, Counterassault, Fracture Defences.
- Ambull a Archivist packy (PvE i třetí strana).
- Approved Ops 2025/2026: viz sekce 8a.

## 8a. Approved Ops (PvP) - 2026 a rozdíly proti 2025

Zdroj: Approved Ops 2026 a 2025 (Wahapedia, výtisk 17. 12. 2026). Shrnuto vlastními slovy; čísla karet a hodnoty jsou z PDF.

### Společná kostra (obě sady)
- Každý hráč bodue ze tří opů: crit op (společný, akce na mapě a kontrola objective markerů), kill op (body za vyřazené nepřátele), tac op (tajně vybraný z karet archetypu týmu: Infiltration, Recon, Security, Seek & Destroy).
- Primary op: povinný STRATEGIC GAMBIT v 1. turning pointu; hráč tajně určí, který ze tří opů je jeho primary. Z každého opu lze získat nejvýše 6 VP. Na konci bitvy se primary opy odhalí a hráč dostane navíc polovinu VP z toho opu (zaokrouhleno nahoru).
- Příprava: roll-off, vítěz určí, kdo má initiative; ten vybere drop zone, soupeř dostane druhou a kartu Re-roll initiative. Operativci a až 4 druhy equipmentu se vybírají tajně a odhalují současně; start 2 CP; každý tajně volí tac op. Equipment, který se staví před bitvou (žebříky aj.), se rozmisťuje střídavě po jednotlivých kusech, potom střídavě třetiny týmu (zaokrouhleno nahoru), vždy celé v drop zone a s orderem Conceal.
- Initiative v každém turning pointu: roll-off bez přehazování remíz. Začíná poražený: střídavě hraje kartu initiative (mění výsledek hodu, i nad 6 nebo pod 1) nebo pasuje, až pasují oba po sobě. Týmová pravidla, která roll-off ovlivňují, se použijí před kartami. Re-roll přehodí hod a nový výsledek nahradí dosavadní úpravy. Vítěz rozhodne, kdo má initiative. Poražený (kromě 4. turning pointu) dostane kartu s hodnotou čísla turning pointu (+1/-1, +2/-2, +3/-3). Při remíze vyhrává ten, kdo initiative zrovna nemá.
- Konec: po čtyřech turning pointech. Pokud má jeden hráč v killzone nulu operativců, druhý dohraje zbylé turning pointy sám. Nejvíc VP vyhrává, shoda je remíza.
- Kill op (stejný v obou sadách): kill grade 1 až 5; za každý nově dosažený grade 1 VP; na konci +1 VP, pokud je grade vyšší než soupeřův. Počet vyřazených nepřátel potřebný pro grade 1 až 5 podle počtu nepřátel na startu (2026): 5 nepřátel 1-2-3-4-5; 6: 1-2-3-5-6; 7: 1-3-4-6-7; 8: 2-3-5-6-8; 9: 2-4-5-7-9; 10: 2-4-6-8-10; 11: 2-4-7-9-11; 12: 2-5-7-10-12; 13: 3-5-8-10-13; 14: 3-6-8-11-14. (V sadě 2025 se řádek pro 6 nepřátel liší: 1-2-4-5-6; ostatní řádky, které jsem srovnal, souhlasí.)

### Approved Ops 2026 - co je jinak než 2025
- Killzony s mapami: Armageddon, Volkus, Tomb World a nová Hivesprawl, vždy 6 map. (2025: Volkus, Gallowdark, Octarius, Tomb World, Bheta-Decima a neutrální mapy.)
- Crit opy 1 až 3 jsou stejné (Secure, Loot, Transmission). Nové crit opy 4 až 9: 4. Align Data-spirits (akce Convert Data-spirit: marker pod kontrolou se přiřadí vám nebo soupeři; bod za každý přiřazený marker, max 2 VP za turning point), 5. Sacred Ground (konsekrace markerů, akce Desecrate soupeřovu konsekraci zruší), 6. Key Extraction (akce Extract Key: klíč z cizího objective markeru, nositel nesmí Dash ani být přesazen dál než 6"), 7. Signal Pulse (akce Direct Signal aktivuje marker), 8. Unlock Archeotech (každý má na svém markeru token Unlock; akce Input Code ho přesune na střed nebo na soupeřův marker), 9. Sequence Code (hráči přidělují čísla 1 až 6 markerům, na konci se počítá nejdelší souvislá řada). (2025: Orb, Stake Claim, Energy Cells, Download, Data, Reboot.)
- Tac opy: všechny jsou nové. 2026: Infiltration (Sabotage, Place Devices, Intercept Enemy Plans), Recon (Scout Ahead, Flare Signal, Scan Enemy Position), Security (Seekers, Secure Perimeter, Ritual), Seek & Destroy (Targeted for Elimination, Blood Rites, Trophies). 2025: Infiltration (Plant Devices, Steal Intelligence, Track Enemy), Recon (Flank, Retrieval, Scout Enemy Movement), Security (Plant Banner, Martyrs, Envoy), Seek & Destroy (Rout, Sweep & Clear, Dominate).
- Tac opy 2026 stručně: Sabotage (akce umístí marker u Heavy terénu ve vlastním území soupeře, bod za každý nevyřazený marker na konci turning pointu, max dvakrát za bitvu), Place Devices (až 2 zařízení, bod za zařízení do 4" od nepřítele u objective markeru), Intercept Enemy Plans (zachycení nepřátelského operativu do 3" a bod za nesený marker na konci turning pointu), Scout Ahead a Seekers a Targeted for Elimination (strategický gambit: vyberu tři operativce, soupeř z nich určí dva; body za jejich pozice nebo za vyřazení cílů), Flare Signal (dva Flare Site markery v území soupeře, akce Flare, max 2 VP za turning point), Scan Enemy Position (akce Scan Enemies, body podle součtu APL nepřátel do 4" od markeru), Secure Perimeter (bod za prázdné vlastní území a za vyšší součet APL do 1" od středové čáry), Ritual (Ritual Site marker v území soupeře), Blood Rites (tři Ceremony markery, které se krví a pomazáním zpevňují), Trophies (až šestkrát za bitvu trofej u vyřazeného nepřítele, akce Claim Trophy).
- Nové typy terénu v Killzone: Hivesprawl: Electrified (kdo přelézá, utrpí D3+1 zranění) a Obscuring (je-li prvek celý v cestě střelby, cíl je obscured). Hivesprawl obsahuje manufactorum ruins, ruin corners, galvanic relays, rockcrete barricades, capacitor cluster, shock array a generator shrine.
- Rozdíl pravidel: v 2026 platí, že markery objective se u všech killzón kromě Bheta-Decima staví na podlahu killzone.

## 9. NPO a solo

- Aktivace NPO z balíčku karet 1-13 (tajný, losuje se bez vracení, promíchá se v Ready a při vyčerpání); tabulka účinku karet je v každé misi.
- Behaviour (Brawler, Marksman, Battler, Guardian): pevný seznam akcí podle priority; první proveditelná se provede, jinak expended.
- Threat principle: nejednoznačné volby řeší pořadí priorit z pravidel; při remíze volí hráč nebo náhoda. Není to AI.
- NPO nemají CP, gambity pasují (Joint Ops), nemohou counteractovat, rezerva bodů pro reinforcements.
- Nemesis operativa: builder (allegiance, velikost, chování, zbraně, traity), core rules Extra Defence, Bulky, Towering Size; Control stat místo APL pro markery; 2 aktivace za TP, max 12" a 5 AP za TP pro hráčskou Nemesis.

## 10. Týmy

### Sanctifiers (Adepta Sororitas, archetyp Seek & Destroy / Security)
- Složení: Confessor, Cherub a 9 dalších z: Conflagrator, Death Cult Assassin, Drill Abbot, Miraculist, Missionary (dvě možné výbavy variant), Persecutor, Preacher (až 4), Reliquant, Salvationist; většina unikátní.
- Faction rules: Blaze (zbraňové pravidlo + token zranění v čase), Ministorum Sermon (gambit: Orator, aura 3"/6" u Confessora, snížení zranění 4+ o 1).
- 4 strategy ploys, 4 firefight ploys (včetně Rosarius, Unwavering Devotion), 5 equipment (Sanctification Orbs, Purity Seals, Ecclesiarchy Texts, Imperial Cult Symbols aj.).
- Tokeny: Blaze, Doused, Commanding Declamation, Orator, Holy Light, Miracle atd.

### Canoptek Circle (Necrons, archetyp Security / Recon)
- Složení: Geomancer, 2 Tomb Crawler, Accelerator, Reanimator, 3 Warrior (volby zbraní; max 1 transdimensional isolator).
- Faction rules: Obelisk Node Matrix (3 markery, pohyb 3" v gambitu, matrice mezi markery do 6", bonusy Accurate 1 a +1 APL uvnitř).
- 4 strategy ploys (Hypershielding, Cryptogravitic Repulsion, Transdynamic Amplification, Souldrain), 4 firefight ploys (Shield Flare, Nodal Response, Animate Obelisk Nodes, Sacrificial Thrall), 4 equipment.
- Vyžaduje geometrii plochy mezi markery (20 mm široké linie) a stavy tokenů (Reanimate, Molecular Breach).

## 11. Funkce, které jádro bude muset umět navíc

- Geometrie: 2D polygony terénu a základen, LoS přes targeting lines, vzdálenosti kolem zdí (Wall terrain), 3D výšky pro Vantage.
- Stavové efekty a tokeny s dobou trvání (do konce aktivace/TP).
- Interrupty (Guard, Fight/Shoot jako reakce), zrušení akce a návrat stavu.
- Rezervy a outflank/reserve nasazení, reinforcements.
- Přenos (Portable barricade), markery nesené operativy.

## 12. Otevřené otázky

1. Datacardy operativů obou týmů v textu.
2. Výchozí killzona a rozměry (Volkus vs. Gallowdark vs. Tomb World) pro první milník.
3. Jak řešit viditelnost: zjednodušená 2D (výchozí) vs. plná 3D.
4. Approved Ops 2025/2026: shrnuto v 8a; zbývá rozhodnout, které sady a které tac opy se naprogramují jako první.
5. Pořadí implementace týmů a režimů (navrženo: Preliminary Ops PvP hot-seat, pak Joint Ops solo).

## 13. Pohyb po patrech a žebříky - jak je to teď v kódu (build 156)

Stav popisuje kód, ne ověřenou hru. Konkrétní čísla jsou v `packages/engine/walkmove.js`, `walkgeo.js`, `walkworld.js` a `client/pathfind.js`; podrobnosti o žebřících a datech v `docs/LADDERS.md`.

- Cena cesty je součet úseků, každý zaokrouhlený nahoru na celý palec. Řetěz drobných úseků je tedy dražší než jedna přímka, proto se nalezená cesta ve výpočtu zjednodušuje (vynechá se bod, pokud ji engine přijme a cena nevzroste).
- Svislé překonání patra: nahoru podle výšky, nejméně 2" a zaokrouhleně nahoru; dolů se první 2" neplatí. Nízká překážka (zeď do 3", v kódu 78 mm) se přelézá nahoru a zase dolů. Vstup do dveří ze země stojí 1" navíc.
- Žebřík (universal equipment): svislý rozdíl se počítá 1" nahoru a zdarma dolů, ale jen pro rozdíl do 3,5". Engine žebřík použije, jen když základna začíná do 1" od paty a končí do 1" od vršku žebříku na správném patře. Do těchto 1" se měří od okraje základny a od okraje žebříku.
- Umístění žebříku (mimo starší značky): jen na patní čáru jednoho z uložených míst žebříku, dále než 1" od dveří, více než 2" od jiných žebříků a vybavení a v území vlastní strany. Značka nese `dir`, `top`, `topLevel`, `topZ`, `footZ`, `spot` a `against`; bez `against` ji hledání ani kontrola tahu nepoužijí.
- Známé nedostatky: žebřík se v některých situacích (půl palce od základny) zatím nepoužije, i když by měl; příčinu ukazují řádky v okénku výpočtu pohybu. Cover, obscuring a control range pořád pracují s obdélníky dílů, ne se skutečnými modely.
