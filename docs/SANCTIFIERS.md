# Sanctifiers - stav pravidel (build 188)

Zdroj: Wahapedia Sanctifiers (únor 2026). Audit 22. 12. 2026, čtením kódu; nic nebylo spuštěno ve hře.

## Odpovídá pravidlům (před buildem 187)
Datacardy všech 11 operativců a výběr týmu; Blaze (token, D3 při aktivaci, volba hod / −1 APL); Ministorum Sermon (gambit, Orator, 3"/6", −1 zranění 4+); The Emperor Protects, Fervent Brawl, Zealous Persecution, Rally the Flock; Rosarius, Ardent Eradication, Redeemed Through Fire, Unwavering Devotion; Sanctification Orbs, Purity Seals, Ecclesiarchy Texts, Imperial Cult Symbols; Incentivise, Trained Assassin, Fly.

## Build 187 (`client/demo-ui-115.js`)
- Medikit: cíl v dosahu kontroly (viděté a do 1"), bez bonusu Comms Device.
- Holy Relic (Missionary) a Defend the Faith (Preacher) pro „benefitting from the Sermon“. Relikvii poznám podle zbraní (bez zbraně melee brazier).
- Null Skull, Cherub a Cult Icon při kontrole markerů, Conversion Field, Spread the Word (Severe), Sanctification Rack.
- Miracle (Miraculist), Merciless Castigation a Fanatical Retribution (Persecutor).
- Commanding Declamation (Confessor): dotaz jednou za bitvu, když nepřítel do 6" a vidětý chce provést akci; D6 > APL zruší akci (AP se nevrací, counteract končí). Jen se zapnutými reakcemi, ne proti NPO.

## Build 188 (`client/demo-ui-116.js`)
- Schola Progenium Disciplinarian (Drill Abbot): spojenec Sanctifier do 6" ignoruje zranění „injured“ (Move, Hit) při provádění akcí (ne u unikátních akcí).
- Cherub s Conceal v krytu nejde zaměřit (střelba), pokud je střelec dal než 2".
- Lead the Procession (Confessor jako Orator, od 2. TP): po Charge / Fall Back / Reposition mohou spojenci, kteří těží ze Sermonu a jsou vidět, každý zdarma Charge / Fall Back / Reposition do 3", jeden po druhém; při skončení musí stále být v dosahu Sermonu. Automaticky, bez otázky.
- Imperial Cult Devotion (Reliquant, 1× za TP): připravený spojenec vyřazený do 6" a vidětý smí zdarma provést jednu akci (ne Fight), pak je vyřazen. Během akce zůstává na desce s 1 zraněním.
- Volný Fall Back a volné pohyby Miracle a Lead the Procession do 3"; panel volných akcí má správný nadpis.

## Nehotovo
- Bladed Stance (Death Cult Assassin): výběr kostky před normálním pořadím boje vyžaduje změnu starch oken boje.
- Miracle nezahazuje zbylé kostky samostatně (zranění akce je už odečteno).
- Volný druhý Fight Persecutora a volné akce Imperial Cult Devotion mají dosah 2".
- Blaze s tokeny více hráčů najednou se ruší společně.
