# KT Arena – lokální spuštění

1. Demo bez instalace: otevři `kt-arena-demo-3d.html` v prohlížeči (dvojklik). Funguje i na mobilu.
2. Testy (Node 20+): `node --test tests/`
3. Znovu sestavit demo ze zdrojů: `node tools/build-demo.mjs` -> `dist/kt-arena-demo-3d.html`

Editor terénu je v demu pod tlačítkem „Editor terénu“. Rozložení se ukládá v prohlížeči (localStorage)
a jde exportovat / importovat jako JSON. Data kusů a výchozí rozložení jsou v `content/kt3/killzones/volkus.js`.
Rozměry kusů a rozložení jsou předběžné, ne oficiální mapa.

Mise (Preliminary Ops, PvP): crit op se losuje D3 (Secure / Loot / Transmission) nebo ji vybereš v editoru terénu.
Kill op používá oficiální tabulku kill gradů (5-14 operativců). Pravidla jsou v `packages/engine/mission.js`.
Cíle (objective markers) lze přetahovat v editoru; kontrola rozmístění hlídá pravidla ze setupu mise.

Joint Ops (solo proti NPO): tlačítka Joint 1 Breach / 2 Sabotage / 3 Escape v demu. NPO (6 datakaret) se skládají podle limitu Wounds,
chování Brawler/Marksman a pravidlo threat principle jsou v `packages/engine/npo.js`, mise v `packages/engine/joint.js`.

Modely terénu: `node tools/decimate-obj.mjs <složka s OBJ> 2200` vytvoří `client/models-data.js` (14 zjednodušených modelů M1-M14, cca 600 kB). Soubor je v ZIPu; bez něj se demo sestaví bez modelů.
V demu tlačítko Modely: přiřazení modelů k dílům A-N z manuálu, uložení v prohlížeči, export/import JSON.
Potvrzené přiřazení modelů k dílům A-N je v `content/kt3/killzones/volkus-models.json`.

Terén Volkus: 14 dílů A-N (11 podle pravidel + 3 fire steps L, M, N). Rozměry A-F jsou naměřené (Reddit) a ověřené proti 3D modelům; rubble a fire steps jsou odhad z KTDojo a z modelů.

Oficiální mapy: v demu je výběr Approved Ops 2025, Volkus, mapy 1-3 (rozložení a cíle přečtené z oficiálních obrázků). U oficiálních map se nekontrolují překryvy ani cíle uvnitř budov a startovní pozice se hledají mimo terén v drop zónách.
