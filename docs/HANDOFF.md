# KT Arena – předání stavu (prosinec 2026, aktualizace 20. 12., build 133)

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

## Nehotové / další kroky
1. Žebříky: ověřit ve hře (ghost vs. postavený model, natočení sítě `lesenka-niz`), test, který pokládá přes skutečný krok vybavení.
2. Cover, obscuring a control range stále počítají s obdélníky dílů, ne se skutečným modelem.
3. Hra neotáčí modely terénu podle ručního natočení (jen pevný fit na obdélník).
4. Tomb World a ostatní týmy: stejná analýza průchodnosti.
5. Pravidla Firebase; případně přihlašování přes Firebase Auth.
6. Složka `Pravidla/` (PDF) a `docs/Maps/` nejsou ve verzovaném repu (velké soubory, autorská práva) – drží se lokálně.

## Nástroje
`tools/build-team-models.mjs` (OBJ -> kompaktní modely), `tools/pair-textures.mjs`, `tools/terrain-report.mjs`, `tools/terrain-real.mjs`, `tools/build-walkmasks.mjs`, `tools/feedback.mjs`, `tools/serve.py`. Zdrojové OBJ/textury jsou ve složce `Models/` (v .gitignore, 458 MB).
