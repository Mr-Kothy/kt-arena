# Approved Ops a Joint Ops - stav ve hře (build 158)

Tento soubor doplňuje `docs/rules-inventory.md` (sekce 8a) a `docs/UI-LAYERS.md`. Komentář v `client/demo-ui-38.js` odkazuje na „sekci 8b“: je to tato stránka.

## Co je naprogramované

| Část | Soubor | Stav |
|---|---|---|
| Crit opy 1 až 3 | `packages/engine/mission.js` | ve hře |
| Crit opy 4 až 9, balíček 2025 (Orb, Stake Claim, Energy Cells, Download, Data, Reboot) | `client/demo-ui-39.js` | ve hře, neověřeno v běhu |
| Crit opy 4 až 9, balíček 2026 (Align Data-Spirits, Sacred Ground, Key Extraction, Signal Pulse, Unlock Archeotech, Sequence Code) | `client/demo-ui-39.js` | ve hře, neověřeno v běhu |
| Initiative karty, primary op, tajný výběr tac opu | `client/demo-ui-35.js` | ve hře |
| Tac opy 2025: Rout, Dominate, Martyrs, Sweep & Clear, Steal Intelligence | `demo-ui-35.js`, `demo-ui-36.js` | ve hře |
| Tac opy 2025: Plant Devices, Track Enemy, Flank, Retrieval, Scout Enemy Movement, Plant Banner, Envoy | `client/demo-ui-38.js` (build 157) | napsané, nespuštěné |
| Tac opy 2026 (všech 12) | `demo-ui-35.js`, `demo-ui-36.js` | ve hře |
| Joint Ops: Breach, Sabotage, Escape | `packages/engine/joint.js` | ve hře (solo) |
| Joint Ops z Nemesis Operatives (Erosion of Power, Outmanoeuvre, Ambush, Strongpoint Assault) | záložka Mise v pravidlech (`demo-ui-37.js`) | jen text; mapy chybějí |

## Domněnky v build 157 (tac opy 2025)
Text PDF nechává tyto věci otevřené; v kódu je zvoleno:
- **Flank**: kolbiště se dělí čárou ve středu výšky desky (y = 11″). Odhalení je tlačítko ve fázi Strategy (akce `aoGambit`, kind `flank`). Body se počítají jen po odhalení.
- **Envoy**: výběr je akce `aoGambit` (kind `envoy`, target = operativec). Zranění se porovnávají od okamžiku výběru. Operativec „ignorovaný pro kill op“ není v datech žádný, proto se nevyluƒçuje nikdo.
- **Track Enemy**: „platný cíl“ se bere z `geo.shootTargets(s, id, null)`, tedy bez ohledu na zbraň a dosah. Vzdálenost do 6″ se měří mezi okraji základen.
- **Scout Enemy Movement**: viditelnost z `geo.visible(a, b)`, vzdálenost nad 6″ mezi okraji základen; monitored platí jen v TP, ve kterém byla akce provedena.
- **Retrieval**: za prohledání 1 VP bez stropu za TP (karta strop neuvádí); na konci bitvy 1 VP za každý nesený marker. Pick Up Marker se bere jako 1 AP mimo control range nepřítele, když operativec nic nenese.
- **Plant Banner**: marker se pokládá klikem na desku; kontrola: do control range operativce (1″ od okraje základny, marker má poloměr 10 mm), celý v soupeřově území, od neutrálního okraje víc než 5″. Banner mohou zvednout i nepřátelé.
- **Plant Devices**: Device tokeny jsou uloženy u hráče (`t.dev`), kreslené jako „D“ vedle objective markeru.

## Co chybí
1. Joint Ops z Nemesis Operatives: potřebují mapy (poloha objective markerů, drop zón, místa 1 až 3 u Strongpoint Assault). Pokud je dodáš jako souřadnice, dá se přidat do `packages/engine/joint.js` a `client/demo-ui-59.js` (karty misi). Nutné nové vlastnosti: balíček NPO karet s tabulkou na misi, rezerva a outflank, Nemesis NPO s APL 2 nebo 3, kampaňové řetězení.
2. Approved Ops v solo hře: Approved Ops je hra pro dva hráče. Nečekané chování: nabídka Solo nasazuje jen Joint Ops. Je potřeba rozhodnout, co má solo Approved Ops představovat.
3. Test ve hře: nic z build 157 a 158 nebylo spuštěno.

## Nové vrstvy klienta (doplnek k docs/UI-LAYERS.md)

| Soubor | Obsah |
|---|---|
| 37 | záložka Mise v pravidlech: každý crit op a tac op svůj úsek, vysvětlivky, slovníček, Joint Ops z Nemesis Operatives jako text; opravuje překepy z `ui-33` |
| 38 | sedm tac opů 2025 (viz tabulka), akce `aoGambit`, vkládání Banneru kliknutím, písmena B a R a D na desce |
| 100 | okno výpočtu pohybu `#kcalc`; od buildu 158 i hlídač překrývání (`guard()`) pro `#kcalc` a `#ladderBtn` |

Poznámka: soubor `demo-ui-100.js` se sestavuje po `demo-ui-90.js`, než dokument `UI-LAYERS.md` tvrdí, že 90 je poslední. Pořadí sestavení je číselné.
