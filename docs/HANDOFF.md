# KT Arena – předání stavu (prosinec 2026)

## Spuštění
- Hra: `KT Arena.command` (dvojklik, port 8080, potřebuje `dist/`; sestavení `node tools/build-demo.mjs`).
- Terén (průchodnost): `KT Teren.command` (port 8098), stránka `local/terrain-walk.html`.
- Testy: `node --test tests/` (178). Na Macu je node jen v aplikaci Perplexity; stačí jakýkoli node 20+.

## Co je hotové
- Texturované modely týmů a terénů (`client/models-team-*.js`, ~26 MB), editor modelů operativců, varianty, kalibrace (`client/operative-defaults.json`, `lib` je zatím prázdné – přiřazení modelů musí uživatel znovu vyexportovat).
- Zpětná vazba a účty: Firebase Realtime DB `https://kt-arena-default-rtdb.europe-west1.firebasedatabase.app` (v `client/demo-ui-41.js`). Pravidla DB jsou v testovacím režimu (po 30 dnech skončí) – nutné upravit.
- Vybavení (`client/models-team-equip.js`): 10 modelů bez textur + 4 tokeny granátů (textura; názvy `grenade-token-1..4` čekají na pojmenování). Zatím není zapojeno do vykreslování.
- Terén Volkus – průchodnost: `client/terrain-walk.js` (analýza), `tools/build-walkmasks.mjs` -> `content/kt3/killzones/volkus-walk.js` (data, nezávislá na podstavě), `packages/engine/walkmask.js` (`canStand`, `canClimb`, `levelsOf`), `tests/walkmask.test.js`.
  - Pravidla: aspoň 50 % plochy podstavy na podlaze, střed na podlaze; podstavy do 50 mm smí pod strop (Ceiling); lezení do 1" vodorovně a ~3" svisle (v datech povoleno až 3,4" kvůli nepřesnosti modelů).
  - Natočení modelů (ručně doladěno): pevnost A -2,2°, ostatní -0,5°; malé ruiny E, F mají automatický úhel (zkontrolovat).
  - Pevnost B má půdorys 20 x 20 cm (změřeno), výška prvního patra 7,4 cm.

## Nehotové / další kroky
1. Zapojit `canStand`/`canClimb` do pohybu a rozmístění figurek (převod poloh a otočení kusu na souřadnice masky), seskoky a skoky podle pravidel (Pravidla/Killzones).
2. Hra neotáčí modely terénu podle ručního natočení (jen pevný fit na obdélník).
3. Tomb World a ostatní týmy: stejná analýza průchodnosti.
4. Pravidla Firebase; případně přihlašování přes Firebase Auth.
5. Složka `Pravidla/` (PDF) a `docs/Maps/` nejsou ve verzovaném repu (velké soubory, autorská práva) – drží se lokálně.

## Nástroje
`tools/build-team-models.mjs` (OBJ -> kompaktní modely), `tools/pair-textures.mjs`, `tools/terrain-report.mjs`, `tools/terrain-real.mjs`, `tools/build-walkmasks.mjs`, `tools/feedback.mjs`, `tools/serve.py`. Zdrojové OBJ/textury jsou ve složce `Models/` (v .gitignore, 458 MB).
