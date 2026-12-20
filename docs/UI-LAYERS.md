# Vrstvy klienta (client/demo-ui-N.js)

Hra se sestavuje (`tools/build-demo.mjs`) do jednoho HTML: engine (`packages/engine`), obsah (`content/`), pak **všechny `client/demo-ui-N.js` v číselném pořadí**. Pozdější soubor nepřepisuje starší, ale **obaluje jeho funkce** (`render`, `paint`, `drawEqLabels`, `drawMove`, `legalActions`, `applyAction`, `pfGhost`, `pfNav`, `startMove`, `execPlan`, `drawSurround`, `face`, `proj`, `drawTexMesh` ...). Poslední soubor je tedy nejvnější vrstva.

Pravidla, která z toho plynou:
- Nový soubor dostane nejvyšší číslo. Soubory se obalují zevnitř ven, proto patří pozdější logika níž v pořadí.
- Výjimka v obalené funkci přeruší všechno, co za ní následuje (např. v `render` ostatní panely a tlačítka). Proto je `demo-ui-78.js` poslední a chytá výjimky (červený rámeček dole vlevo).
- Soubory s `{ ... }` nebo `(() => { ... })()` nesmí obsahovat `return` mimo funkci (celý bundle je jeden skript; chyba syntaxe zastaví hru).
- Nepatrná řetězcová záplata starších souborů (`PATCH` v `build-demo.mjs`) hlásí `patch missed`, když se text změní.

## Mapa (jen to, co je ověřeno čtením)
| Soubor | Obsah |
|---|---|
| 1 | jádro: stav hry, rasterizér (`tri`, `face`, `prism`), kamera, `paint`, kreslení pohybu |
| 3 | vstup (ukazatel, tažení, menu), `renderMain` a karta operativce |
| 5 | barvy týmů, klik-náhled pohybu (`clickPrev`), editor výbavy, slovníček pojmů, STARÁ volba kvality (viz níže) |
| 35 | Approved Ops (iniciativa, tac opy) |
| 42, 43 | akce týmů (Sanctifiers, Canoptek), volné akce `s.free` |
| 48 | skryje `opAct` akce z karty operativce |
| 49 | textury a knihovna modelů, rasterizér s texturou (`ttri`, `drawTexMesh`), přepínač textur |
| 51 | chodící budovy (`createWalkGeo`), tlačítko End activation (`#endAct`), patra, náhled lezení |
| 53 | Battleclade (Transfer Power, Network Counteract, Omniscanner ...) |
| 61 | rychlý start, pojistka kreslení (`paint=guard`) |
| 63 | Shift při tažení: cíl vždy na patře |
| 66 | náhled pohybu po patrech, žebříky, test pohybu |
| 69 | pravidlo Fly (akce `flyRepo`/`flyFall`/`flyCharge`) |
| 70 | viditelnost (paprsky z očí, popisky) |
| 72 | ořez u kamery, `window.__ktClip`, textury podle kvality |
| 73 | dosah pohybu (kontury), Fly jako výchozí pohyb |
| 74 | tři kvality grafiky, jedna barevná paleta |
| 75 | oči modelů pro 3D viditelnost |
| 76 | fotografická herní deska (`boards/volkus.jpg`) |
| 77 | editor anotací dílů terénu (podlahy, dveře, okna, žebříky) |
| 78 | ochrana proti výjimkám a nouzové ovládání ukončení aktivace |

Ostatní soubory (2, 4, 6–34, 36–41, 44–47, 50, 52, 54–60, 62, 65, 67, 71) tu nejsou popsány, protože nebyly při poslední revizi prověřeny.

## Známý dluh
- `demo-ui-5.js` stále obsahuje starou volbu kvality (`QS`, `QL`, `applyRS`, režim kostek `models:false`). `demo-ui-74.js` ji při startu přepne na bezpečnou úroveň a její ovládací prvky odstraní. Správný úklid je smazat ten blok v souboru 5.
- `proj` je v `demo-ui-1.js` a znovu v `demo-ui-72.js` (bez dělení nulou). Při příštím zásahu sloučit.
- Rozmístění žebříků (`demo-ui-66.js`) i anotace žebříků (`demo-ui-77.js`) řeší totéž; po nasazení `volkus-notes.json` je třeba sjednotit.
- `walkworld.js` bere o.eye z klienta (`demo-ui-75.js`). Test na to zatím neexistuje.
- Firebase pravidla databáze jsou podle `HANDOFF.md` v testovacím režimu (omezená platnost); je třeba je zkontrolovat.
- `HANDOFF.md` je zastaralý (např. bod 1 v „Nehotové“ už je hotový). Aktuální stav je tento soubor.
