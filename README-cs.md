# KT Arena – lokální spuštění

1. Demo bez instalace: otevři `kt-arena-demo-3d.html` v prohlížeči (dvojklik). Funguje i na mobilu.
2. Testy (Node 20+): `node --test tests/`
3. Znovu sestavit demo ze zdrojů: `node tools/build-demo.mjs` -> `dist/kt-arena-demo-3d.html`

UI je rozdělené do client/demo-ui-1.js (stav, log, kamera, 3D vykreslování), demo-ui-2.js (panely rekací, gambitů, vybavení, rozmístění a přípravy hry) a demo-ui-3.js (panely, karty, editory, ovládání, menu). Build je spojuje v tomto pořadí.

Editor terénu je v demu pod tlačítkem „Editor terénu“. Rozložení se ukládá v prohlížeči (localStorage)
a jde exportovat / importovat jako JSON. Data kusů a výchozí rozložení jsou v `content/kt3/killzones/volkus.js`.
Rozměry kusů a rozložení jsou předběžné, ne oficiální mapa.

Mise (Preliminary Ops, PvP): crit op se losuje D3 (Secure / Loot / Transmission) nebo ji vybereš v editoru terénu.
Kill op používá oficiální tabulku kill gradů (5-14 operativců). Pravidla jsou v `packages/engine/mission.js`.
Cíle (objective markers) lze přetáhnout v editoru; kontrola rozmístění hlídá pravidla ze setupu mise.

Joint Ops (solo proti NPO): tlačítka Joint 1 Breach / 2 Sabotage / 3 Escape v demu. NPO (6 datakaret) se skládají podle limitu Wounds,
chování Brawler/Marksman a pravidlo threat principle jsou v `packages/engine/npo.js`, mise v `packages/engine/joint.js`.

Modely terénu: `node tools/decimate-obj.mjs <složka s OBJ> 2200` vytvoří `client/models-data.js` (14 zjednodušených modelů M1-M14, cca 600 kB). Soubor je v ZIPu; bez něj se demo sestaví bez modelů.
V demu tlačítko Modely: přiřazení modelů k dílům A-N z manuálu, uložení v prohlížeči, export/import JSON.
Potvrzené přiřazení modelů k dílům A-N je v `content/kt3/killzones/volkus-models.json`.

Terén Volkus: 14 dílů A-N (11 podle pravidel + 3 fire steps L, M, N). Rozměry A-F jsou naměřené (Reddit) a ověřené proti 3D modelům; rubble a fire steps jsou odhad z KTDojo a z modelů.

Oficiální mapy: v demu je výběr Approved Ops 2025, Volkus, mapy 1-3 (rozložení a cíle přečtené z oficiálních obrázků). U oficiálních map se nekontrolují překryvy ani cíle uvnitř budov a startovní pozice se hledají mimo terén v drop zónách.

Ovládání: klikni na operativce (nebo na tlačítko v panelu), zvol Engage/Conceal, pak s ním táhni po mapě. Cesta kolem terénu a nepřátel se najde sama (client/pathfind.js), engine pohyb zkontroluje, a když je cesta delší než Move, přidá se Dash. Tlačítko Vrátit poslední pohyb vrací pohyby v rámci aktivace.

Rozhraní: client/shell.html a client/shell.css (hlavička se stavem hry, menu, karta operativce). Písma Barlow Condensed / Barlow / Share Tech Mono se načítají z Google Fonts, bez internetu se použijí systémová písma.

Jazyky: texty pro hráče jsou v client/loca/<kód>.js (jeden soubor na jazyk, klíč -> text, placeholdery {jmeno}); logika je v client/loca.js. Nový jazyk = zkopírovat client/loca/en.js na <kód>.js a přeložit hodnoty, build i test si soubor najdou sami. Chybějící klíče se berou z angličtiny. Test tests/loca.test.js hlídá stejné klíče a placeholdery ve všech jazycích a že každý použitý klíč existuje. Názvy operativců, zbraní a pravidel zbraní zůstávají anglicky (oficiální názvy).

Drop zóny: data zón jsou v content/kt3/killzones/volkus.js (dropZones, jointZones). Hra začíná hodem na iniciativu, hráč s iniciativou vybere zónu, pak se střídavě rozmísťují třetiny týmu (zaokrouhleno nahoru), vždy celá základna v zóně, s rozkazem Conceal. Pak běžný hod na iniciativu pro první turning point. Logika je v packages/engine/game.js (selectZone, deploy) a geo.validateDeploy.

Příprava hry (client/demo-ui-2.js + packages/engine/pregame.js): kill teamy, hod na iniciativu (vítěz rozhoduje), cílové markery (na vlastní mapě podle pravidel Preliminary Ops, na oficiálních mapách pevné), crit op (D3), drop zóna, tajný výběr operativců a vybavení s předáním zařízení a společným odhalením, 2 CP, pak rozmísťování po třetinách a hod na iniciativu prvního turning pointu. Výběr operativců hlídá pravidla týmu (validateRoster), vybavení max 4 různé volby (validateEquipment).

Rozhraní v2: celá obrazovka je 3D mapa (canvas se přizpůsobí oknu), menu je jeden sloupec (Solo hra, Hot seat, Online hra, Army painter, Nastavení, Pravidla, Konec) a pozadím hlavního menu je pomalu se otáčející náhodná oficiální mapa. Panely jsou přesouvatelná okna (táhni za záhlaví, tlačítko – sbalí). Karta vlastního operativce vyjíždí vlevo dole, karta nepřítele vpravo dole. Tažení myší otáčí kameru tak, že scéna sleduje kurzor.

Gambit krok (packages/engine/ploys.js): hráči střídavě použijí STRATEGIC GAMBIT nebo pasují, dokud nepasují oba po sobě; každý gambit jednou za turning point, strategy ploys stojí 1 CP, faktionové gambity (Ministorum Sermon, Obelisk Node Matrix) jsou zdarma. Efekty jsou napojené na střelbu a boj (re-rolly obrany, Ceaseless, Lethal 5, Accurate 1, snížení Dmg, +1 APL v matrixu). Rally the Flock a Cryptogravitic Repulsion zatím nejsou implementované (v menu jsou označené).

Vybavení (packages/engine/equip.js): po výběru zóny se střídavě, kus po kusu, pokládá vybavení (území, vzdálenost 2″ od jiného vybavení, těžká barikáda do 4″ od drop zóny), teprve pak se rozmísťují operativci. Implementované efekty: ammo cache, mines, light a heavy barricade (jako terén), utility grenades (stun, smoke), explosive grenades (frag, krak), purity seals, imperial cult symbols, ecclesiarchy texts, nanoscarab caskets, phase shifter. Zatím bez efektu: razor wire, comms device, ladders, portable barricade, sanctification orbs, matrix manipulator, awakened obelisk nodes. Rozměry barikád (2x0,5″ a 3x0,7″) jsou odhad, pravidla je neuvádějí.

Firefight ploys a Command Re-roll: střelba i boj se dělí na okna reakcí (stav s.react v packages/engine/game.js): přesměrování cíle, kostky útoku, obranné kostky, ignorování poškození a v boji střídavé přehazování od hráče s iniciativou. Command Re-roll přehodí jednu kostku (každou jen jednou), ostatní ploys jsou jednou za turning point. Okna se otevřou jen když má hráč CP a volbu, a vypinají se v Nastavení nebo automatickým pasováním. Hotové: Command Re-roll, Ardent Eradication, Rosarius, Unwavering Devotion, Shield Flare, Sacrificial Thrall, Nodal Response, Animate Obelisk Nodes. Redeemed Through Fire čeká na pravidlo Blaze.
