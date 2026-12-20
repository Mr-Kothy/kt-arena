# Vrstvy klienta (client/demo-ui-N.js)

Hra se sestavuje (`tools/build-demo.mjs`) do jednoho HTML: engine (`packages/engine`), obsah (`content/`), pak **všechny `client/demo-ui-N.js` v číselném pořadí**. Pozdější soubor nepřepisuje starší, ale **obaluje jeho funkce** (`render`, `paint`, `chips`, `renderCards`, `drawEqLabels`, `drawMove`, `legalActions`, `applyAction`, `pfGhost`, `pfNav`, `startMove`, `execPlan`, `drawSurround`, `face`, `proj`, `drawTexMesh` ...). Poslední soubor je tedy nejvnější vrstva.

Pravidla, která z toho plynou:
- Nový soubor dostane nejvyšší číslo. Soubory se obalují zevnitř ven.
- Výjimka v obalené funkci přeruší všechno, co za ní následuje (např. v `render` ostatní panely a tlačítka). Proto `demo-ui-78.js` chytá výjimky (červený rámeček dole vlevo).
- Soubory s `{ ... }` nebo `(() => { ... })()` nesmí obsahovat `return` mimo funkci (celý bundle je jeden skript; chyba syntaxe zastaví hru).
- `PATCH` v `build-demo.mjs` je řetězcová záplata starších souborů; hlásí `patch missed`, když se text změní.
- `legalActions` se volá z mnoha míst při každém překreslení (panel, tlačítko konce aktivace, karta, viditelnost, dosah) a je drahé (3D viditelnost).
- Dvojité pozor: `ui-23` a `ui-27` na chvíli prázdní `S.eq.terrain` / `markers` / `smokes` při kreslení popisků (`drawEqLabels`). Vrstva, která potřebuje skutečné vybavení, se musí volat PO vnitřní vrstvě (jako `ui-70`) nebo před ní (jako `ui-73`).
- Engine nenabízí `endActivation` ve stavech `s.react`, `s.fight`, `s.blazePend`, `s.rally`, `s.free` (ui-43, ui-53), `s.netChoose` (ui-53), `s.ao.ini` / `s.ao.sel` / `s.ao.plc` / `s.ao.ch` (ui-35, 36, 38, 39). Tlačítko End activation (`ui-51`) se v nich skryje; důvod ukazuje `ui-78`.

## Mapa (všechny soubory přečteny)
| Soubor | Obsah |
|---|---|
| 1 | jádro: stav hry, rasterizér (`tri`, `face`, `prism`), kamera, `paint`, kreslení pohybu |
| 2 | panely reakcí, gambitů, uzlů, nasazení, předhra, hlavní barvy `OWN` (staré, přebarvuje `ui-5`) |
| 3 | vstup (ukazatel, tažení, menu), `renderMain` a karta operativce |
| 4 | Blaze, Rally, panel Redeemed Through Fire |
| 5 | barvy týmů, klik-náhled pohybu (`clickPrev`), editor výbavy, slovníček, velké kostkové karty, STARÁ volba kvality (dluh) |
| 6 | pozadí menu s náhodnými operativci |
| 7 | modely výbavy, přesouvání výbavy při nasazení |
| 8 | STARÝ editor dveří (`DOORS` v localStorage); používají ho `ui-21` (barva dveří) a `ui-66` (žebříky) |
| 9 | editor modelů operativců (kalibrace `OPCAL`, oči), import OBJ |
| 10 | posun kamery prostředním tlačítkem / Ctrl |
| 11 | tlačítko Rychlý start (start je v `ui-61`) |
| 12 | nápovědy pravidel (TIPS), značky pravidel zbraní, výběr příkazu Engage/Conceal (`#ordq`) |
| 13 | `createGeo` dostane `climb:true`, `maxTerrainR:0.8` (platí i pro chodící geometrii) |
| 14 | STARÝ „Řez modelu a patra“ (`LEVELS` v localStorage); používá ho `ui-21` k barvení budov. Skutečná data pater jsou ve `volkus-walk.js` |
| 15 | jména operativců na desce, plovoucí karta, úpravy editoru soupisky |
| 16 | popisek `build 0.N`, zvýraznění operativce vybraného z panelu |
| 17 | ukládání her (autosave po každé akci, sloty, export/import souboru) |
| 18 | tokeny u operativců (pořadí, Blaze, Doused, Stun...) |
| 19 | nahrání oficiální grafiky tokenů (`kt-token-art.png`) |
| 20 | detailní barvy terénu (stiny, rez) pro plošně stínovaný terén |
| 21 | barvy stavby po částech (podlaha, zdi, okna, dveře) podle `LEVELS` a `DOORS` |
| 22 | horní lišta (v1), záře zón nasazení, záložka LOG |
| 23 | horní lišta (v2), seznam „Už hráli“, zvýraznění při najetí na panel |
| 24 | pravidla hry v menu (text, česky), štítky `TABS` |
| 25 | horní lišta (v3, platí), posuvný panel PRŮBĚH, zásuvka Ploys |
| 26 | navigace pravidel v menu |
| 27 | překlopení stran, záložky karet OPERATIVEC/CÍL, nápověda u výbavy |
| 28 | posuvníky a rozložení pravidel v menu |
| 29 | karty operativců v pravidlech |
| 30, 31 | umisťování karet vedle Ploys, barva zásuvky |
| 32 | vlastní výběrové seznamy místo `<select>` (seznam `#csl`) |
| 33 | data tac opů a crit opů pro Approved Ops (text) |
| 34 | oprava dvou literárních popisů v datech z `ui-33` (lepší opravit přímo ve `ui-33`) |
| 35 | Approved Ops (iniciativa, tac opy) |
| 36 | AO: výběr cílů (Seekers, Scout Ahead, Targeted for Elimination) |
| 37 | AO: Sweep & Clear, Steal Intelligence, Scan, Trophies, Devices, Intercept |
| 38 | AO: Flare, Blood Rites, Ritual, Sabotage |
| 39 | AO: crit opy 4–9 pro 2025 a 2026 (`s.ao.cm`, `s.ao.ch`) |
| 40 | mobil: rozložení, celá obrazovka, instalace, registrace `sw.js` |
| 41 | účty a statistiky přes Firebase (menu je skryje) |
| 42, 43 | akce týmů (Sanctifiers, Canoptek), volné akce `s.free` |
| 44 | zásuvka Ploys, automatické faction gambity |
| 45 | blok akcí na kartě, boxy týmů nahoře, druhý slovníček |
| 46, 47 | vzhled zásuvky Ploys a písma |
| 48 | skryje `opAct` akce z karty, synchronizace Ploys |
| 49 | textury a knihovna modelů, `ttri`, `drawTexMesh`, přepínač textur |
| 50 | tlačítko Feedback (ukládá do Firebase, přiřadí chyby a stav hry) |
| 51 | chodící budovy (`createWalkGeo`), tlačítko End activation (`#endAct`), patra |
| 52 | tooltip pravidla Battleclade |
| 53 | Battleclade (Transfer Power, Network Counteract, Omniscanner ...) |
| 54 | přenosná bariera (Move with Barricade) |
| 55 | žebříky z vybavení do `createWalkNav` |
| 56 | text „proč nejde patro“ v náhledu pohybu (v režimu chození ho překrývá `ui-66`) |
| 57 | test pohybu (mapa s jedním operativcem Move 99) |
| 58 | ořez ploch (`face`) o rovinu kamery |
| 59 | menu: karty pravidel a mapy, schování účtů a online hry |
| 60 | zahájení testu pohybu (kamera, texturované modely, limit hledání) |
| 61 | rychlý start náhodných týmů, pojistka kreslení (`paint=guard`) |
| 62 | editor modelů: Equip objekty bez očí, výška žebříku |
| 63 | Shift při tažení: cíl vždy na patře |
| 64 | vlastní posuvníky v editorech modelů |
| 65 | skryje „Řez modelu a patra“ v editoru operativců |
| 66 | náhled pohybu po patrech, žebříky, test pohybu |
| 67 | automatické přiřazení modelů, synchronizace kalibrací do veřejné Firebase (`opmodels`) |
| 69 | pravidlo Fly (akce `flyRepo`/`flyFall`/`flyCharge`) |
| 70 | viditelnost (paprsky z očí, popisky) |
| 71 | `operative-defaults.json` (hlavní kopie kalibrací, verze) |
| 72 | ořez u kamery pro textury, `window.__ktClip`, textury podle kvality |
| 73 | dosah pohybu (kontury), Fly jako výchozí pohyb |
| 74 | tři kvality grafiky, jedna barevná paleta |
| 75 | oči modelů pro 3D viditelnost |
| 76 | fotografická herní deska (`boards/volkus.jpg`) |
| 77 | editor anotací dílů terénu (podlahy, dveře, okna, žebříky) |
| 78 | ochrana proti výjimkám a nouzové ovládání ukončení aktivace |
| 79 | drobné opravy: seznamy nad editorem, Esc, text o stavu terénu |

## Známý dluh
- `demo-ui-5.js` stále obsahuje starou volbu kvality (`QS`, `QL`, `applyRS`, režim kostek `models:false`). `demo-ui-74.js` ji při startu přepne na bezpečnou úroveň a její ovládací prvky odstraní. Správný úklid je smazat ten blok v souboru 5 (je potřeba celý soubor, má asi 37 KB).
- Horní lišta se skládá třikrát: `ui-22` (`topBar`), `ui-23` (`topBar2`) i `ui-25` (`topBar3`) ji při každém `chips()` znovu sestaví od nuly a platí jen poslední. Funkce v `ui-22` a `ui-23` jsou bez účinku, stačí vypnout volání.
- Dveře a patra jsou třikrát: starý editor v `ui-8` a `ui-14` (localStorage), skutečná data z `local/terrain-doors.html` a `build-walkmasks.mjs`, a nový editor `ui-77` (`volkus-notes.json`). Staré editory nelze smazat: `ui-21` z nich barví budovy a `ui-66` čeí k žebříkům.
- Žebříky: `ui-55` dodává žebříky do `createWalkNav` a `ui-66` je předává ještě jednou. Stačí jedna cesta.
- `proj` je v `demo-ui-1.js` a znovu v `demo-ui-72.js`. Ořez u kamery je dvakrát: `ui-58` pro `face`, `ui-72` pro textury a 2D kreslení.
- `walkworld.js` bere o.eye z klienta (`demo-ui-75.js`). Test na to zatím neexistuje.
- `ui-2` definuje staré barvy týmů, `ui-5` je přepisuje (a `build-demo.mjs` patchuje `paint`). Jedno místo by stačilo.
- Veřejná Firebase databáze: `ui-41` (účty a hesla jako otisk), `ui-50` (feedback a stavy her), `ui-67` (zapisuje kalibrace každých 4 s). Pravidla DB jsou podle `HANDOFF.md` v testovacím režimu (omezená platnost) a zápis může provést kdokoli s adresou. Účty jsou v menu skryté, ale kód běží.
- `ui-17` ukládá po každé akci celý stav hry do localStorage (až 10 slotů + autosave); riziko plného úložiště spolu s kalibracemi a notes.
- `ui-40` registruje `sw.js`, který ukládá do mezipaměti každý GET (i modely týmů, desítky MB); pro každou verzi vzniká nová mezipaměť.
- Dvě řetězce literarních popisů opraví `ui-34` místo aby byly správně v `ui-33` (a v `ui-33` je v textu Blood Rites navíc překlep „ob%řadní“).
- `HANDOFF.md` je zastaralý. Aktuální stav je tento soubor.
