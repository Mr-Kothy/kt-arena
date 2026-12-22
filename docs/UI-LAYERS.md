# Vrstvy klienta (client/demo-ui-N.js)

Hra se sestavuje (`tools/build-demo.mjs`) do jednoho HTML: engine (`packages/engine`), obsah (`content/`), pak **všechny `client/demo-ui-N.js` v číselném pořadí**. Pozdější soubor nepřepisuje starší, ale **obaluje jeho funkce** (`render`, `paint`, `chips`, `renderCards`, `drawEqLabels`, `drawMove`, `legalActions`, `applyAction`, `plShootFx`, `plMeleeFx`, `plDmg`, `ffIgnoreOk`, `ffRedirect`, `finishPool`, `markerControl`, `beginTp`, `pfGhost`, `pfNav`, `face`, `proj`, `doApply`, `absorb`, `reactPanel`, `unitCard`, `fmt` ...). Poslední soubor je tedy nejvnější vrstva.

Pravidla, která z toho plynou:
- Nový soubor dostane číslo podle toho, kam patří. `demo-ui-90.js` obaluje `render` s pojistkou proti výjimkám. **Soubory 91 a další (až 112) se načítají za ním**, jejich wrappery jsou tedy vně té pojistky: výjimka v jejich vlastním kódu (ne ve volané starší funkci) se nezachytí. Proto mají vlastní `try/catch` a hlásí přes `window.__ktReport`.
- **Pořadí má význam i pro tabulky ploys:** pozdější soubor může přepsat `todo:true` nebo popis z dřívějšího. Proto se `demo-ui-81.js` instaluje přes `setTimeout(0)` až po všech ostatních.
- Výjimka v obalené funkci přeruší všechno, co za ní následuje.
- Soubory s holou `{ ... }` nebo `(() => { ... })()` nesmí obsahovat `return` mimo funkci (celý bundle je jeden skript; `return` uvnitř `(()=>{...})()` je v pořádku). **Pozor:** funkce deklarované jako `function jmeno(){}` uvnitř holeho bloku se v prohlížeči kopírují do globálního jména a mohou přepsat funkci jádra (build 87: `draw` v `ui-70`). Nové soubory proto piš jako `(()=>{ ... })();` nebo funkce přiřazuj `const`.
- `PATCH` v `build-demo.mjs` je řetězcová záplata starých souborů; hlásí `patch missed`, když se text změní. Seznam týmů s knihovnou modelů `[SANCT,CANOP,BCLADE]` se ve všech souborech rozšíří o `VESP,XV26`.
- `legalActions` se volá z mnoha míst při každém překreslení a je drahé (3D viditelnost a od buildu 180 i 3D cover).
- Engine (`packages/engine/*.js`) je v bundlu plochý skript: i jeho nevyvezené funkce (`runShoot`, `doAction`, `strikeOpt`...) a funkce `finishPool`, `bestBlock`, `ffIgnoreOk`, `ffRedirect`, `plDmg`, `plShootFx`, `plMeleeFx` jdou z klienta přepsat. Tak se do ploys zasahuje bez úpravy enginu. Moduly `walk*.js` jsou v jedné IIFE `WALKENG`.
- Tabulky ploys (`TEAM_GAMBITS`, `PLOY_DEFS`, `FF_PLOYS` v `packages/engine/ploys.js`) jsou obyčejné objekty, týmy 4 a 5 se do nich doplňují z klienta. U ploys se stav `todo:true` zobrazí v zásuvce jako „zatím neimplementováno“.
- Engine nenabízí `endActivation` ve stavech `s.react`, `s.fight`, `s.blazePend`, `s.rally`, `s.free`, `s.netChoose`, `s.retro`, `s.ao.ini` / `sel` / `plc` / `ch`. Tlačítko End activation (`ui-51`) se v nich skryje a navíc počítalo s rozpracovaným pohybem (`pend`); důvod ukazuje `ui-90`.

## Testovací prostředí
`demo-ui-82.js`: adresa s `?test=ploys` spustí hru XV26 (A) proti Vespidům (B) s CP (`&cp=12`), týmy uprostřed desky, čtyři zranění operativci a lišta Test vlevo dole.

## Mapa
Sloučené soubory (build 83 až 86) mají vlastní bloky v pořadí starých souborů.

| Soubor | Obsah |
|---|---|
| 1 | jádro: stav hry, rasterizér, kamera, `paint`, kreslení pohybu, kreslení markerů objektivů |
| 2 | panely reakcí, gambitů, uzlů, nasazení, předhra, staré barvy `OWN` |
| 3 | vstup (ukazatel, tažení, menu), `renderMain`, karta operativce, `dragWin` (táhne okna za `.wh` a `.ch`) |
| 4 | Blaze, Rally, Redeemed Through Fire |
| 5 | barvy týmů, klik-náhled pohybu, editor výbavy, slovníček, velké kostky (`bigDiceCard`; pro střelbu se od buildu 178 vytváří a skrývá CSS, boj ji používá), STARÁ volba kvality (dluh) |
| 6 | pozadí menu |
| 7 | modely výbavy, přesouvání výbavy |
| 8 | STARÝ editor dveří (používají ho `ui-21` a `ui-66`) |
| 9 | editor modelů operativců, import OBJ |
| 10 | posun kamery prostředním tlačítkem / Ctrl |
| 11 | tlačítko Rychlý start |
| 12 | nápovědy pravidel, značky zbraní, volba Engage/Conceal (`#ordq`) |
| 13 | `createGeo`: `climb`, `maxTerrainR` |
| 14 | STARÝ „Řez modelu a patra“ (`LEVELS`, používá `ui-21`) |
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
| **30** | **KARTY A ZÁSUVKA** (staré 30, 31, build 92 a 104): poloha karty cíle, jména na záložkách, barva zásuvky, ukotvení karet (blokuje `.wh` i `.ch`) |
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
| 51 | chočící budovy, tlačítko End activation (`#endAct`), patra, náhled lezení |
| 52 | tooltip pravidla Battleclade |
| 53 | Battleclade |
| 54 | přenosná bariera |
| 55 | žebříky z vybavení do `createWalkNav` |
| 56 | text „příčina, proč nejde patro“ (v režimu chozí ho kreslí `ui-66`) |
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
| 70 | viditelnost (build 87 v uzavřeném rozsahu; build 91: bez „ne ví“ a bez textů u spojenců); číselné karty a důvody nevalidních cílů předává do `ui-105` |
| 71 | `operative-defaults.json` (hlavní kopie kalibrací) |
| 72 | ořez u kamery pro textury |
| 73 | dosah pohybu: dva kulaté přerušované kruhy (Reposition, Dash), Fly jako výchozí pohyb |
| 74 | tři kvality grafiky, jedna paleta |
| 75 | oči modelů pro 3D viditelnost |
| 76 | fotografická herní deska |
| 77 | editor anotací dílů terénu |
| 80 | týmy 4 a 5 (Vespid Stingwings, XV26): pravidla, Communion, dróni, Markerlight |
| 81 | pozdní ploys (instaluje se až po všech): XV26 Vectored Retro-Thrusters (stav `s.retro`), Vespid Ocelli |
| 82 | testovací scénář `?test=ploys` |
| 83 | XV26 Patient Hunters, boj |
| 84 | XV26 Holowave, Saviour Protocols, Prepare Ambush |
| 85 | XV26: tabulky ploys, jména, Patient Hunters (střelba), Ghostshroud |
| 86 | Vespidi: tabulky ploys, Hardened Exoskeleton, Airborne Predators, Sting (Lethal, Shock) |
| 87 | Vespidi: Aerial Agility, Sting (Hit), Vicious Venom, Neutron Overload |
| 88 | XV26 Bonds of Unity (volba Move/Hit), Vespid Darting Flight |
| 89 | pozdní doplňky: pravé tlačítko = zrušit, záře tahu hráče (A vlevo, B vpravo), tokeny objektivů, tlačítko Průhled a obrysy schovaných operativců |
| **90** | pojistka proti výjimkám a rámeček s důvodem, drobné opravy, kontrola seznamu v `UI-CONTRACT.md` (staré 78, 79, 81) |
| 91–104 | nezdokumentováno zde; viz komentář na začátku každého souboru (91–99 a 101–103 se při úkliduj 22. 12. neprošly; 97 = výběr cíle a zbraně při střelbě, 98/104 = seznam připravených operativců, 100 = okno výpočtu pohybu a `__ktRealMarkers`) |
| 105 | barva Engage, stejné boxy týmů, hover popup terénu (obdélník), HTML karty platných cílů `#infoLayer` s čárami, důvod nevalidního cíle v `#oppop`, potlačení dvojitých karet kostek (`bigDiceCard`) |
| 106 | přejmenování panelu na Akce, pulzující kroužky u jednotek zasažených speciální akcí |
| 107 | výběr zbraní (náhodně v rychlém startu, v soupisce), APL zbývající/maximální na kartě |
| 108 | okno výpočtu pohybu jen při pohybu, CP popup (mise, Victory points dole, Communion), bez textu „nedost. AP“ |
| 109 | animace střelby na mapě: kamera, stopy, záblesk, číslo zranění |
| 110 | okno střelby `#sd`: jedno okno, pořadí podle pravidel, reakce uvnitř, animace kostek, výsledek z události `shoot`; nastavení Reakce při střelbě |
| 111 | zpětná vazba po každé akci (karta u logu + řádek `▸` v logu), seznam vyřazených v Akci; skrytí karet cílů při otevřeném okně střelby (`body.sdOn`) |
| 112 | karty cílů zůstávají zavřené po střelbě, dokud se znovu nezvolí Střelba (`body.cardsHold`); hover popup terénu z voxelového modelu a ploché díly (sutiny) uvnitř budov |

## Ploys, které stále chybí
- **XV26:** Engage Jet Pack (ignorování svislé vzdálenosti jednoho lezení a jednoho seskoku; cena lezení je v `climbCost` v `geo2d.js` a ve vyhledávání `walknav.js`, vyžaduje nový stav ve vyhledávání a test ve hře).
- **Přesnost podle pravidel:** Vicious Venom a Neutron Overload se nejdřív připraví tlačítkem a CP se stržává až při kritu (engine nemá okno pro útočníka). Aerial Agility neřeší interrupt.

## Známý dluh
- `demo-ui-5.js` stále obsahuje starou volbu kvality; `demo-ui-74.js` ji při startu vypne. Správný údlid je smazat ten blok (je potřeba celý soubor, asi 37 KB). Stejně tak karta kostek pro střelbu (`bigDiceCard`) se po buildu 178 stále sestavuje a jen se skrývá (`body.sdOn #dice2 .bd`); pro boj se používá.
- Boj (výběr zbraně, hody, reakce, údery a bloky) je pořád ve starých oknech; okno `#sd` pokrývá jen střelbu.
- Rozdíl dvou textů stejné změny stavu: `ui-111` (`narrate`, text pro kartu a log) a `ui-106` (`marks`, jen kroužky). Společný kód by šel sjednotit.
- Dveře a patra jsou třikrát: starý editor v `ui-8` a `ui-14`, skutečná data z `local/terrain-doors.html` a `build-walkmasks.mjs`, a nový editor `ui-77`. Staré editory nelze smazat (`ui-21`, `ui-66`).
- Žebříky dodává `ui-55` a znovu `ui-66`. Stačí jedna cesta.
- `proj` je v `ui-1` a `ui-72`; ořez u kamery je v `ui-58` a `ui-72`.
- `ui-2` definuje staré barvy týmů, `ui-5` je přepisuje.
- `ui-34` opravuje literární popisy z `ui-33`; šlo by to opravit přímo ve `ui-33`.
- Veřejná Firebase databáze: `ui-41` (účty), `ui-50` (feedback), `ui-67` (kalibrace každé 4 s). Pravidla DB jsou podle `HANDOFF.md` v testovacím režimu.
- `ui-17` ukládá po každé akci celý stav hry do localStorage (riziko plného úložiště).
- `ui-40` registruje `sw.js`, který cachuje i modely týmů.
- Funkce deklarované v holych bloccích jinde než v `ui-70` mohou mít stejný problém (`ui-73`: `source`, `tiles`, `legend`...); kdyby se objevil další rušivý rámec, řešení je stejné.
- Pomalá místa po buildu 180: 3D cover se počítá pro každý cíl při každém překreslení (`legalActions`); nebylo měřeno.
