# Canoptek Circle - stav pravidel (build 186)

Zdroj: PDF Canoptek Circle (errata říjen 2026) a Wahapedia (stejná verze). Audit 22. 12. 2026, čtením kódu; nic nebylo spuštěno ve hře.

## Hotovo před buildem 185
Datacardy všech šesti operativců; Obelisk Node Matrix (20mm linie, do 6″, +1 APL max 3, Accurate 1); Hypershielding, Transdynamic Amplification, Souldrain, Cryptogravitic Repulsion; Shield Flare, Sacrificial Thrall, Animate Obelisk Nodes; Nanoscarab Caskets, Phase Shifter, Matrix Manipulator, Awakened Obelisk Nodes; akce Geomantic Disturbance, Canoptek Control, Molecular Breach, Overcharge, Cranial Overload, Nanoscarab Beam.

## Build 185 (`client/demo-ui-113.js`)
- Nodal Response umí i Cryptogravitic Repulsion.
- Overcharge, Cranial Overload, Nanoscarab Beam: alternativa „uvnitř matrice“; bez bonusu Comms Device; Overcharge nemůže na Geomancera; Beam nemůže na sebe.
- Canoptek Control a Molecular Breach: cíl v matrici musí být vidět. Canoptek Control smí dát i volný Fight.
- Geomantic Disturbance: bod musí být vidět (2D čáry proti průhlednému terénu).
- První turning point: Canoptek hráč nemůže pasovat gambity, dokud nepoloží Obelisk Node markery.
- Dimensional Banishment, Reanimate, Aggressive Defence, Expendable Construct (jen mise Preliminary), Steadfast, Weapon Sentinel, ovládání markerů Obelisk Node markery.

## Build 186 (`client/demo-ui-114.js`, `canoptek-circle.js`)
- A Ceaseless Scuttling: gambit od 2. TP; místo se vybere automaticky (nejbližší platné místo u Geomancera v drop zone), bez kliknutí na mapu.
- Molecular Breach: i Charge (končí v dosahu nepřítele, 1 AP) a Fall Back (končí mimo dosah, 2 AP).
- Geomancer: Obelisk Node Control pro Secure / Loot / Transmit (marker, který ovládá jeden z jeho nodů). Operate Hatch ne.
- Souldrain zůstává na nepříteli po zbytek aktivace, pokud skončil akci (nebo prošel) v matrici.
- Nastavení Reanimate: automaticky / vypnuto.
- Tremorglaive (quake) je střelecká zbraň (odvozeno z pravidel Blast a Seek Light; PDF nemá ikony).

## Nehotovo
- Reanimate se použije automaticky nebo vůbec (není otázka při každém použití); volný Dash po něm je omezen na 2″ (pravidlo: 3″).
- „Intervening“ měřené ze středu, ne z celé základny; Matrix Manipulator měřený ke středu (pravidlo: rozšiřující se tvar).
- Matrice se nemění přes Wall terrain (Tomb World); nody nelze čtením zdi omezit.
- Operate Hatch přes Obelisk Node Control.
- Approved Ops kill op nezná Expendable Construct (nezkontrolováno).
