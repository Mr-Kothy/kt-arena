# KT Arena - rules inventory (v0.1)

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
| Approved Ops 2025 a 2026 | zatím nezpracováno |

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

## 8. Mise

- Preliminary Ops (PvP): kill op + crit op (Secure, Loot, Transmission), 4 TP.
- Joint Ops (solo/coop proti NPO): Breach, Sabotage, Escape (základní pack); rozšířený pack z Nemesis Operatives: Erosion of Power, Outmanoeuvre, Ambush, Strongpoint Assault s kampaňovým řetězením.
- Multiplayer Ops (3-4 hráči): pořadí hráčů místo iniciativy, elimination op + crit op.
- Nemesis Ops (PvP): Territorial Gains, Flanking Strike, Counterassault, Fracture Defences.
- Ambull a Archivist packy (PvE i třetí strana).
- Approved Ops 2025/2026: zatím nezpracováno.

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
4. Approved Ops 2025/2026: zahrnout do prvního milníku?
5. Pořadí implementace týmů a režimů (navrženo: Preliminary Ops PvP hot-seat, pak Joint Ops solo).
