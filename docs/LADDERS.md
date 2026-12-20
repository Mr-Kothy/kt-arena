# Žebříky (stav 20. 12. 2026, build 133)

## Data
- Zdroj: export z nástroje **Díly** (Modely terénů), JSON `version: 3`, `ladderSpots` u každého dílu. Uloženo jako `SPOTS` v `client/demo-ui-93.js` (cm v souřadnicích dílu).
- Jedno místo = `[patro vršku, vršek a, vršek b, pata a, pata b]`. **Pata** je rozsah, kde smí stát značka žebříku, **vršek** je rozsah, kam žebřík dosedá, bod po bodu (stejný podíl `s` na obou čarách).
- Máme: Stronghold A 8 míst, Stronghold B 8, Large ruin 1 11, Large ruin 2 8. Malé ruiny nemají data, pro ně platí původní pravidlo z `packages/engine/equip.js`.
- Nový export: nahradit pole `SPOTS` v `demo-ui-93.js`.

## Pokládání (`client/demo-ui-93.js`)
1. `eqCheck` (jen pro žebřík): u dílu s místy musí značka stát na patní čáře (do 0,15″), celá ve svém území, víc než 1″ od dveří (střed značky ≥ 1,26″ od buňky dveří přízemí), víc než 2″ od jiných žebříků a vybavení. Jiné přístupové body než dveře se nekontrolují.
2. `eqPlace` (zabalený) po položení značku dokončí funkcí `__ktLadFinish`: přichytí ji na čáru a doplní `dir`, `top`, `topLevel`, `topZ`, `footZ`, `spot`.
3. Duch při pokládání (`eqGhost`) se přichytává k nejbližší patní čáře do 3″.

## Lezení (engine)
`packages/engine/walkmove.js` (`ladderHop`) a `walknav.js` (`ladderCells`): operativec leze nahoru, když začíná do 1″ od žebříku a končí na patře `topLevel` do 1″ od `top`; dolů obráceně. Značka bez `top` (stará) funguje jako dřív (do 2,4″ od značky). Walk engine je v sestavení jeden uzavřený blok (`WALKENG` v `tools/build-demo.mjs`), takže jeho funkce nejdou zabalit z klienta, jen upravit přímo v enginu. Testy: `tests/walk-ladder.test.js`, `tests/walk-ladder-top.test.js`.

## Model (`client/demo-ui-94.js`)
- Kreslí se model `lesenka-niz` z knihovny vybavení (`models/models-team-equip.js`, slug `equip`), výška 3,25″, pata na značce, sklon k bodu `top`, předek ve směru `dir`.
- Natočení samotné sítě: kalibrace `eq-ladder` v Nastavení → Modely operativců → Vybavení plus pevné otočení po 90° (`localStorage` `kt-arena-ladder-yaw`, tlačítko jen v testu).
- Stav 20. 12.: ghost a model po položení stále nemusí sedět; příčina nenalezena (podezření: předek sítě není osa +X).

## Test
`?test=ladders` (`client/demo-ui-96.js` scénář, `client/demo-ui-78.js` tlačítko „Stavět žebřík“): čáry míst (pata modře, vršek zeleně, číslo místa), žluté šipky a štítky u žebříků, dva žebříky u Strongholdu A. Test staví značky sám, ne přes `eqPlace`.

## Smazáno v buildu 131
Stará pravidla hran z buildu 111 (`demo-ui-79`, `demo-ui-91`), pravidlo žebříku podle modelu v `demo-ui-92`.
