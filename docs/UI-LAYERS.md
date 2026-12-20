# Vrstvy klienta (client/demo-ui-N.js)

Hra se sestavuje (`tools/build-demo.mjs`) do jednoho HTML: engine (`packages/engine`), obsah (`content/`), pak **všechny `client/demo-ui-N.js` v číselném pořadí**. Pozdější soubor nepřepisuje starší, ale **obaluje jeho funkce** (`render`, `paint`, `chips`, `renderCards`, `drawEqLabels`, `drawMove`, `legalActions`, `applyAction`, `plShootFx`, `markerControl`, `beginTp`, `pfGhost`, `pfNav`, `face`, `proj` ...). Poslední soubor je tedy nejvnější vrstva.

Pravidla, která z toho plynou:
- Nový soubor dostane číslo podle toho, kam patří. **`demo-ui-90.js` musí zůstat poslední** (chytá výjimky a kontroluje seznam v `docs/UI-CONTRACT.md`).
- Výjimka v obalené funkci přeruší všechno, co za ní následuje. Proto `demo-ui-90.js` (část 1) obaluje `render` jako poslední.
- Soubory s `{ ... }` nebo `(() => { ... })()` nesmí obsahovat `return` mimo funkci (celý bundle je jeden skript).
- `PATCH` v `build-demo.mjs` je řetězcová záplata starých souborů; hlásí `patch missed`, když se text změní. Seznam týmů s knihovnou modelů `[SANCT,CANOP,BCLADE]` se ve všech souborech rozšíří o `VESP,XV26`.
- `legalActions` se volá z mnoha míst při každém překreslení a je drahé (3D viditelnost).
- `demo-ui-22` (blok 2) a `demo-ui-22` (blok 4) na chvíli prázdní `S.eq.terrain` / `markers` / `smokes` při kreslení popisků (`drawEqLabels`). Vrstva, která potřebuje skutečné vybavení, se musí volat PO vnitřní vrstvě (jako `ui-70`) nebo před ní (jako `ui-73`).
- Engine nenabízí `endActivation` ve stavech `s.react`, `s.fight`, `s.blazePend`, `s.rally`, `s.free`, `s.netChoose`, `s.ao.ini` / `sel` / `plc` / `ch`. Tlačítko End activation (`ui-51`) se v nich skryje a navíc počítalo s rozpracovaným pohybem (`pend`); důvod ukazuje `ui-90`.

## Mapa
Sloučené soubory (build 83 až 86) mají vlastní bloky v pořadí starých souborů.

| Soubor | Obsah |
|---|---|
| 1 | jádro: stav hry, rasterizér, kamera, `paint`, kreslení pohybu |
| 2 | panely reakcí, gambitů, uzlů, nasazení, předhra, staré barvy `OWN` |
| 3 | vstup (ukazatel, tažení, menu), `renderMain`, karta operativce |
| 4 | Blaze, Rally, Redeemed Through Fire |
| 5 | barvy týmů, klik-náhled pohybu, editor výbavy, slovníček, velké kostky, STARÁ volba kvality (dluh) |
| 6 | pozadí menu |
| 7 | modely výbavy, přesouvání výbavy |
| 8 | STARÝ editor dveří (používají ho `ui-21` a `ui-66`) |
| 9 | editor modelů operativců, import OBJ |
| 10 | posun kamery prostředním tlačítkem / Ctrl |
| 11 | tlačítko Rychlý start |
| 12 | nápovědy pravidel, značky zbraní, volba Engage/Conceal (`#ordq`) |
| 13 | `createGeo`: `climb`, `maxTerrainR` |
| 14 | STARý „Řez modelu a patra“ (`LEVELS`, používá `ui-21`) |
| 15 | jména operativců na desce, plovoucí karta, editor soupisky |
| 16 | `build 0.N`, zvýraznění operativce z panelu |
| 17 | ukládání her (autosave, sloty, soubor) |
| 18 | tokeny u operativců |
| 19 | grafika tokenů (`kt-token-art.png`) |
| 20 | detailní barvy terénu |
| 21 | barvy staveb po částech (podle `LEVELS` a `DOORS`) |
| **22** | **HORNÍ LIŠTA A BOČNÍ PANELY** (staré 22, 23, 25, 27): záře zón a LOG; seznam „Už hráli“ a zvýraznění; horní lišta, PRŮBĚH, zásuvka Ploys; překlopení stran, záložky karet |
| 24 | pravidla hry v menu (text, česky), `TABS` |
| **26** | **MENU PRAVIDLA** (staré 26, 28, 29): navigace, rozložení a posuvníky, karty operativců |
| **30** | **KARTY A ZÁSUVKA** (staré 30, 31): poloha karty cíle, jména na záložkách, barva zásuvky |
| 32 | vlastní výběrové seznamy místo `<select>` |
| 33 | data tac opů a crit opů (text) |
| 34 | oprava dvou literárních popisů z `ui-33` (lepší opravit ve `ui-33`) |
| 35 | Approved Ops: iniciativa, tac opy |
| **36** | **APPROVED OPS, TAC OPY** (staré 36, 37, 38): výběr cílů, akce a body karet, umísťování markerů; sdílené pomocné funkce |
| 39 | Approved Ops: crit opy 4–9 |
| 40 | mobil, celá obrazovka, instalace, `sw.js` |
| 41 | účty a statistiky přes Firebase (menu je skryje) |
| 42, 43 | akce týmů Sanctifiers a Canoptek, volné akce |
| 44 | zásuvka Ploys, automatické faction gambity |
| 45 | blok akcí na kartě, boxy týmů, druhý slovníček |
| **46** | **VZHLED ZÁSUVKY PLOYS A PÍSMA** (staré 46, 47), jen CSS |
| 48 | skryje `opAct` akce z karty, synchronizace Ploys |
| 49 | textury a knihovna modelů |
| 50 | tlačítko Feedback |
| 51 | chodící budovy, tlačítko End activation (`#endAct`), patra, náhled lezení |
| 52 | tooltip pravidla Battleclade |
| 53 | Battleclade |
| 54 | přenosná bariera |
| 55 | žebříky z vybavení do `createWalkNav` |
| 56 | text „proč nejde patro“ (v režimu chození ho kreslí `ui-66`) |
| 57 | test pohybu |
| 58 | ořez ploch (`face`) |
| 59 | menu: karty pravidel a mapy |
| 60 | zahájení testu pohybu |
| 61 | rychlý start náhodných týmů, pojistka kreslení |
| 62 | editor modelů: Equip objekty |
| 63 | Shift při tažení |
| 64 | posuvníky v editorech modelů |
| 65 | skryje „Řez modelu a patra“ v editoru operativců |
| 66 | náhled pohybu po patrech, žebříky |
| 67 | automatické přiřazení modelů, synchronizace kalibrací do Firebase |
| 69 | pravidlo Fly |
| 70 | viditelnost |
| 71 | `operative-defaults.json` (hlavní kopie kalibrací) |
| 72 | ořez u kamery pro textury |
| 73 | dosah pohybu, Fly jako výchozí pohyb |
| 74 | tři kvality grafiky, jedna paleta |
| 75 | oči modelů pro 3D viditelnost |
| 76 | fotografická herní deska |
| 77 | editor anotací dílů terénu |
| 80 | týmy 4 a 5 (Vespid Stingwings, XV26): pravidla, Communion, dróni, Markerlight |
| **90** | **POSLEDNÍ SOUBOR** (staré 78, 79, 81): pojistka proti výjimkám a rámeček s důvodem, drobné opravy, kontrola seznamu v `UI-CONTRACT.md` |

## Prázdní zástupci ke smazání
`demo-ui-25`, `27`, `28`, `29`, `31`, `37`, `38`, `47`, `78`, `79` a `81` obsahují jen jednu větu komentáře. (`demo-ui-23` je už smazán.)

## Známý dluh
- `demo-ui-5.js` stále obsahuje starou volbu kvality; `demo-ui-74.js` ji při startu vypne. Správný úklid je smazat ten blok (je potřeba celý soubor, asi 37 KB).
- Dveře a patra jsou třikrát: starý editor v `ui-8` a `ui-14`, skutečná data z `local/terrain-doors.html` a `build-walkmasks.mjs`, a nový editor `ui-77`. Staré editory nelze smazat (`ui-21`, `ui-66`).
- Žebříky dodává `ui-55` a znovu `ui-66`. Stačí jedna cesta.
- `proj` je v `ui-1` a `ui-72`; ořez u kamery je v `ui-58` a `ui-72`.
- `ui-2` definuje staré barvy týmů, `ui-5` je přepisuje.
- `ui-34` opravuje literární popisy z `ui-33`; šlo by to opravit přímo ve `ui-33`.
- Veřejná Firebase databáze: `ui-41` (účty), `ui-50` (feedback), `ui-67` (kalibrace každé 4 s). Pravidla DB jsou podle `HANDOFF.md` v testovacím režimu.
- `ui-17` ukládá po každé akci celý stav hry do localStorage (riziko plného úložiště).
- `ui-40` registruje `sw.js`, který cachuje i modely týmů.
- Týmy 4 a 5 (`content/kt3/teams/vespids-stingwing.js`, `xv26-stealth-battlesuits.js`) mají jen část pravidel, viz poznámky v souborech a `ui-80`.
- `HANDOFF.md` je zastaralý. Aktuální stav je tento soubor.
