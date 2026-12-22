# Canoptek Circle - stav pravidel (build 185)

Zdroj: PDF Canoptek Circle (errata říjen 2026) a Wahapedia (stejná verze). Audit 22. 12. 2026, čtením kódu; nic nebylo spuštěno ve hře.

## Hotovo před buildem 185 (odpovídá PDF)
Datacardy všech šesti operativců; Obelisk Node Matrix (20mm linie, do 6″, +1 APL max 3, Accurate 1); Hypershielding, Transdynamic Amplification, Souldrain, Cryptogravitic Repulsion; Shield Flare, Sacrificial Thrall, Animate Obelisk Nodes; Nanoscarab Caskets, Phase Shifter, Matrix Manipulator, Awakened Obelisk Nodes; akce Geomantic Disturbance, Canoptek Control, Molecular Breach, Overcharge, Cranial Overload, Nanoscarab Beam.

## Opraveno v buildu 185 (`client/demo-ui-113.js`)
- Nodal Response umí i Cryptogravitic Repulsion.
- Overcharge, Cranial Overload, Nanoscarab Beam: alternativa „uvnitř matrice“; bez bonusu Comms Device; Overcharge nemůže na Geomancera; Beam nemůže na sebe.
- Canoptek Control a Molecular Breach: cíl v matrici musí být vidět. Canoptek Control smí dát i volný Fight.
- Geomantic Disturbance: bod musí být vidět (2D čáry proti průhlednému terénu).
- První turning point: Canoptek hráč nemůže pasovat gambity, dokud nepoloží Obelisk Node markery.
- Dimensional Banishment, Reanimate (automaticky, bez otázky), Aggressive Defence, Expendable Construct (jen mise Preliminary), Steadfast, Weapon Sentinel, ovládání markerů Obelisk Node markery.

## Nehotovo
- A Ceaseless Scuttling (chybí krok umístění oper. do drop zone).
- Molecular Breach s Charge a Fall Back.
- Obelisk Node Control Geomancera pro misijní akce a Operate Hatch.
- Volný Dash po Reanimate je omezen na 2″ jako ostatní volné akce (pravidlo: Dash 3″).
- Reanimate je automatické; hráč se nemůže rozhodnout nepoužít.
- Souldrain po opuštění matrice uprostřed aktivace; „intervening“ měřené ze středu, ne z celé základny; Matrix Manipulator měřený ke středu.
- Approved Ops kill op nezná Expendable Construct (nezkontrolováno).
- Tremorglaive (quake) má v datech typ melee, ale má Blast a Seek Light (typ není v PDF).
