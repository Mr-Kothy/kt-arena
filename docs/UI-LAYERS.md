# Vrstvy klienta (client/demo-ui-N.js)

Hra se sestavuje (`tools/build-demo.mjs`) do jednoho HTML: engine (`packages/engine`), obsah (`content/`), pak **všechny `client/demo-ui-N.js` v číselném pořadí**. Pozdější soubor nepřepisuje starší, ale **obaluje jeho funkce** (`render`, `paint`, `drawEqLabels`, `drawMove`, `legalActions`, `applyAction`, `pfGhost`, `pfNav`, `startMove`, `execPlan`, `drawSurround`, `face`, `proj`, `drawTexMesh` ...). Poslední soubor je tedy nejvnější vrstva.

Pravidla, která z toho plynou:
- Nový soubor dostane nejvyšší číslo. Soubory se obalují zevnitř ven, proto patří pozdější logika níže v pořadí.
- Výjimka v obalené funkci přeruší všechno, co za ní následuje (např. v `render` ostatní panely a tlačítka). Proto je `demo-ui-78.js` poslední a chytá výjimky (červený rámeček dole vlevo).
- Soubory s `{ ... }` nebo `(() => { ... })()` nesmí obsahovat `return` mimo funkci (celý bundle je jeden skript; chyba syntaxe zastaví hru).
- `PATCH` v `build-demo.mjs` je řetězcová záplata starších souborů; hlásí `patch missed`, když se text změní.
- `legalActions` se volá z mnoha míst při každém překreslení (panel, tlačítko konce aktivace, karta, viditelnost, dosah) a je drahé (3D viditelnost). Při úpravách s ním zašetři.
- Engine nenabízí `endActivation` ve stavech `s.react`, `s.fight`, `s.blazePend`, `s.rally`, `s.free` (ui-43, ui-53), `s.netChoose` (ui-53), `s.ao.ini` / `s.ao.ch` (ui-35, ui-39). Tlačítko End activation (`ui-51`) se v nich skryje; důvod ukazuje `ui-78`.

## Mapa (jen to, co je ověřeno čtením)
| Soubor | Obsah |
|---|---|
| 1 | jádro: stav hry, rasterizér (`tri`, `face`, `prism`), kamera, `paint`, kreslení pohybu |
| 2 | panely reakcí, gambitů, uzlů, nasazení, předhra, hlavní barvy `OWN` (staré, přebarvuje `ui-5`) |
| 3 | vstup (ukazatel, tažení, menu), `renderMain` a karta operativce |
| 4 | Blaze, Rally, panel Redeemed Through Fire |
| 5 | barvy týmů, klik-náhled pohybu (`clickPrev`), editor výbavy, slovníček pojmů, velké kostkové karty, STARÁ volba kvality (viz níže) |
| 6 | pozadí menu s náhodnými operativci |
| 7 | modely výbavy (munice, miny, bariery), přesouvání výbavy při nasazení |
| 8 | STARÝ editor dveří (`DOORS` v localStorage); `bldFrame`, `doorUV`, `toWorld` používá ještě `ui-66` |
| 10 | posun kamery prostředním tlačítkem / Ctrl |
| 11 | jen tlačítko Rychlý start (start je v `ui-61`) |
| 13 | `createGeo` dostane `climb:true`, `maxTerrainR:0.8` (platí i pro chodící geometrii) |
| 14 | STARÝ „Řez modelu a patra“ v editoru modelů terénu (`LEVELS` v localStorage); skutečná data pater jsou v `volkus-walk.js` |
| 15 | jména operativců na desce, plovoucí karta při najetí, úpravy editoru soupisky |
| 16 | popisek `build 0.N` vpravo dole, zvýraznění operativce vybraného z panelu |
| 17 | ukládání her (autosave po každé akci, sloty, export/import souboru) |
| 18 | tokeny u operativců (pořadí, Blaze, Doused, Stun...) |
| 19 | nahrání oficiální grafiky tokenů (`kt-token-art.png`) |
| 20 | detailní barvy terénu (stiny, rez) pro plošně stínovaný terén; přepínač v nastavení |
| 33 | data tac opů a crit opů pro Approved Ops (text) |
| 35 | Approved Ops (iniciativa, tac opy) |
| 39 | Approved Ops: crit opy 4–9 pro 2025 a 2026 (`s.ao.cm`, `s.ao.ch`) |
| 41 | účty a statistiky přes Firebase (menu je skryje, viz dluh) |
| 42, 43 | akce týmů (Sanctifiers, Canoptek), volné akce `s.free` |
| 44 | zásuvka Ploys, automatické faction gambity |
| 45 | blok akcí operativce na kartě, boxy týmů nahoře, druhý slovníček pojmů |
| 48 | skryje `opAct` akce z karty operativce, synchronizace Ploys |
| 49 | textury a knihovna modelů, rasterizér s texturou (`ttri`, `drawTexMesh`), přepínač textur |
| 51 | chodící budovy (`createWalkGeo`), tlačítko End activation (`#endAct`), patra, náhled lezení |
| 52 | tooltip pravidla Battleclade |
| 53 | Battleclade (Transfer Power, Network Counteract, Omniscanner ...) |
| 57 | test pohybu (mapa s jedním operativcem Move 99) |
| 58 | ořez ploch (`face`) o rovinu kamery |
| 59 | menu: karty pravidel a mapy, schování účtů a online hry |
| 61 | rychlý start náhodných týmů, pojistka kreslení (`paint=guard`) |
| 63 | Shift při tažení: cíl vždy na patře |
| 64 | vlastní posuvníky v editorech modelů |
| 66 | náhled pohybu po patrech, žebříky, test pohybu |
| 69 | pravidlo Fly (akce `flyRepo`/`flyFall`/`flyCharge`) |
| 70 | viditelnost (paprsky z očí, popisky) |
| 72 | ořez u kamery pro textury, `window.__ktClip`, textury podle kvality |
| 73 | dosah pohybu (kontury), Fly jako výchozí pohyb |
| 74 | tři kvality grafiky, jedna barevná paleta |
| 75 | oči modelů pro 3D viditelnost |
| 76 | fotografická herní deska (`boards/volkus.jpg`) |
| 77 | editor anotací dílů terénu (podlahy, dveře, okna, žebříky) |
| 78 | ochrana proti výjimkám a nouzové ovládání ukončení aktivace |

Nepopsané (nebyly při poslední revizi čteny): 9, 12, 21–32, 34, 36–38, 40, 46, 47, 50, 54–56, 60, 62, 65, 67, 71.

## Známý dluh
- `demo-ui-5.js` stále obsahuje starou volbu kvality (`QS`, `QL`, `applyRS`, režim kostek `models:false`). `demo-ui-74.js` ji při startu přepne na bezpečnou úroveň a její ovládací prvky odstraní. Správný úklid je smazat ten blok v souboru 5 (je potřeba celý soubor, má asi 37 KB).
- Dveře a patra jsou třikrát: starý editor v `ui-8` a `ui-14` (localStorage), skutečná data z `local/terrain-doors.html` a `build-walkmasks.mjs`, a nový editor `ui-77` (`volkus-notes.json`). Po nasazení notes zvolit jednu cestu a staré dva soubory smazat (pozor, `ui-66` používá `DOORS` z `ui-8`).
- `proj` je v `demo-ui-1.js` a znovu v `demo-ui-72.js` (bez dělení nulou). Ořez u kamery je dvakrát: `ui-58` pro `face`, `ui-72` pro textury a 2D kreslení. Při příštím zásahu sloučit.
- Rozmístění žebříků (`demo-ui-66.js`) i anotace žebříků (`demo-ui-77.js`) řeší totéž.
- `walkworld.js` bere o.eye z klienta (`demo-ui-75.js`). Test na to zatím neexistuje.
- `ui-2` definuje staré barvy týmů, `ui-5` je přepisuje (a `build-demo.mjs` patchuje `paint`). Jedno místo by stačilo.
- `ui-41` (účty): menu je od `ui-59` skryje, ale kód a veřejná Firebase databáze zůstávají (`window.__acc`). Hesla jsou uložena jako SHA-256 otisk ve veřejné databázi a podle `HANDOFF.md` jsou pravidla DB v testovacím režimu (omezená platnost). Buď účty dokončit (pravidla, přihlašování přes Firebase Auth), nebo soubor odstranit.
- `ui-17` ukládá po každé akci celý stav hry do localStorage (až 10 slotů + autosave); stav teď obsahuje i `o.eye`. Nahoře leží riziko plného úložiště (uložené hry, kalibrace, notes, texturové grafiky).
- `HANDOFF.md` je zastaralý (např. bod 1 v „Nehotové“ už je hotový). Aktuální stav je tento soubor.
