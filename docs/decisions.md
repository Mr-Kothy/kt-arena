# KT Arena - rozhodnuti

- Ruleset: Kill Team 3rd edition (stav prosinec 2026, tymy podle errat Sanctifiers 02/2026 a Canoptek Circle 10/2026).
- Prvni killzona: Volkus. Viditelnost (LoS) ve 2D; vysky se ukladaji, ale engine je zatim ignoruje.
- Prvni rezimy: Preliminary Ops PvP (hot-seat), pak Joint Ops solo (NPO bez AI: karty aktivace, behaviour, threat principle). Nemesis Ops je PvP, ne solo.
- Architektura: cisty engine bez grafiky (GameState, applyAction, getLegalActions), pravidla jako pluginy na hooky, obsah (tymy, zbrane, mise, killzony) jako data s verzi rulesetu, N hracu od zacatku.
- Cil: prenositelnost, modularita, mobil (dotyk, PWA), lokalni vyvoj nejdriv, server az pozdeji (zdarma, napr. Cloudflare).
- Mesicni updaty pravidel: verzovane balicky dat a pluginu, zmenovy log, testy.

## Data tymu
- Zdroj: oficialni PDF s datacardy. Texty pravidel nejsou opsany, v datech jsou jen id pravidel (pluginy se implementuji podle PDF).
- Weapon rules zapsana jako retezec 'id:x' (napr. 'range:6 torrent:1 blaze').
- Overit proti PDF: Persecutor Hand flamer (Hit 3+), prirazeni pravidel k operativum u prolinajicich se karet Sanctifiers.
- Accurate u Obelisk Node Matrix je 1 (errata), designer commentary rika 2.

## Volkus
- Rozmery z fyzickych modelu jsou orientacni (provisional). Kit ma 14 kusu, pravidla definuji 11 prvku.
- Layout a polygony se nastavi v editoru terenu (planovano).

## Otevrene
- Approved Ops 2025/2026 zatim nezpracovano.
- Rozmisteni terenu z mapy Preliminary Ops.
