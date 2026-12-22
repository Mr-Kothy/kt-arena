# KT Arena – předání stavu (prosinec 2026, aktualizace 22. 12., build 180)

## Spuštění
- Hra: `KT Arena.command` (dvojklik, port 8080, potřebuje `dist/`; sestavení `node tools/build-demo.mjs`). Lokálně také `node tools/dev.mjs`.
- Terén (průchodnost): `KT Teren.command` (port 8098), stránka `local/terrain-walk.html`.
- Testy: `node --test tests/`. Na Macu je node jen v aplikaci Perplexity; stačí jakýkoli node 20+.
- Nasazení: push do `main` spustí `.github/workflows/pages.yml` (sestaví hru a publikuje na GitHub Pages, `https://mr-kothy.github.io/kt-arena/`). U každé změny uvádět **build i commit**.

## Co je hotové
- Texturované modely týmů a terénů (`client/models-team-*.js`, ~26 MB), editor modelů operativců, varianty, kalibrace (`client/operative-defaults.json`).
- Zpětná vazba a účty: Firebase Realtime DB `https://kt-arena-default-rtdb.europe-west1.firebasedatabase.app` (v `client/demo-ui-41.js`). **Pravidla DB byla v testovacím režimu (30 dní) – zkontrolovat a nastavit podle `docs/firebase-rules.json`.**
- Vybavení: `client/models-team-equip.js`, 10 modelů bez textur + 4 tokeny granátů (textura). Zatím se kreslí jen žebřík (`lesenka-niz`, viz `docs/LADDERS.md`), ostatní vybavení jsou ploché značky.
- Terén Volkus – průchodnost: `client/terrain-walk.js`, `tools/build-walkmasks.mjs` -> `content/kt3/killzones/volkus-walk.js`, `packages/engine/walk*.js`, testy `tests/walk*.test.js`.
- Žebříky: nová data z editoru Díly, pokládání, lezení v enginu, model. Viz `docs/LADDERS.md`.
- 3D viditelnost a (build 180) **3D cover a obscured** z voxelových modelů dílů (`content/kt3/killzones/volkus-vis.js`, `tools/build-vis.mjs`, `packages/engine/walkvis.js`: `createVis`, `createCover3`; napojení v `walkworld.js` jako `opts.cover3` pro `geo2d.js`). Pevnost už není jeden blok: cover = cílová linie ze 9 počátků na základně útočníka (ve výšce očí) k bodům na přivrácené straně základny cíle ve čtyřech výškách trefí krychli dílu s Heavy/Light typem, který má krychli do 1″ od základny cíle; obscured = trefí Heavy díl, krychle do 1″ od základny útočníka nebo cíle se nepočítají. Jako ve 2D musí platit pro všechny počátky. Seek (`ignore: all`) cover vypíná. Test `tests/cover3d.test.js`. Díly bez voxelových dat (sutiny, palebné schody) zůstávají 2D obdélníky.
- Okno střelby (build 178–179, `client/demo-ui-110.js`): jedno okno `#sd` v pořadí podle pravidel (cíl, útok, obrana, zranění), reakce (Command Re-roll, Ardent Eradication, ignorování zranění) uvnitř okna, animace házení kostek, výsledek přehraný z události `shoot`. Animace střelby na mapě a zaměření kamery: `client/demo-ui-109.js`.
- Zpětná vazba po akcích (build 173–175, `client/demo-ui-111.js`): karta u logu a řádek `▸` v logu, seznam vyřazených jednotek v okně Akce.
- Karty cílů (`#infoLayer` z `demo-ui-105.js`): skryté při otevřeném okně střelby (`body.sdOn`, build 179) a po střelbě zůstávají zavřené, dokud se znovu nezvolí akce Střelba (`body.cardsHold`, build 180, `client/demo-ui-112.js`).
- Hover popup terénu (build 180, `demo-ui-112.js`): u dílů s voxelovým modelem (pevnosti, ruiny) se myš páruje s povrchem modelu a popup popisuje podlahu patra, zeď, okno s mřížemi, nízkou zeď k přelezení, horní hranu, strop a dveře; sutiny a palebné schody zůstávají na obdélníku z `demo-ui-105.js`.

## Nehotové / další kroky
1. Žebříky: ověřit ve hře (ghost vs. postavený model, natočení sítě `lesenka-niz`), test, který pokládá přes skutečný krok vybavení.
2. Control range stále počítá s obdélníky dílů (cover a obscured jsou od buildu 180 ve 3D pro díly s voxelovým modelem). Build 180 nebyl spuštěn ani vizuálně ověřen, včetně výkonu (cover se počítá pro každý cíl při každém překreslení).
3. Hra neotáčí modely terénu podle ručního natočení (jen pevný fit na obdélník).
4. Tomb World a ostatní týmy: stejná analýza průchodnosti.
5. Pravidla Firebase; případně přihlašování přes Firebase Auth.
6. Složka `Pravidla/` (PDF) a `docs/Maps/` nejsou ve verzovaném repu (velké soubory, autorská práva) – drží se lokálně.
7. Boj (výběr zbraně, hody, reakce, údery a bloky) je pořád ve starých oknech; okno střelby ho nepokrývá.

## Nástroje
`tools/build-team-models.mjs` (OBJ -> kompaktní modely), `tools/pair-textures.mjs`, `tools/terrain-report.mjs`, `tools/terrain-real.mjs`, `tools/build-walkmasks.mjs`, `tools/build-vis.mjs` (voxelová data pro 3D viditelnost a cover), `tools/feedback.mjs`, `tools/serve.py`. Zdrojové OBJ/textury jsou ve složce `Models/` (v .gitignore, 458 MB).
