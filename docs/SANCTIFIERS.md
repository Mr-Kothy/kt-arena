# Sanctifiers - stav pravidel (build 187)

Zdroj: Wahapedia Sanctifiers (únor 2026). Audit 22. 12. 2026, čtením kódu; nic nebylo spuštěno ve hře.

## Odpovídá pravidlům (před buildem 187)
Datacardy všech 11 operativců a výběr týmu; Blaze (token, D3 při aktivaci, volba hod / −1 APL); Ministorum Sermon (gambit, Orator, 3"/6", −1 zranění 4+); The Emperor Protects, Fervent Brawl, Zealous Persecution, Rally the Flock; Rosarius, Ardent Eradication, Redeemed Through Fire, Unwavering Devotion; Sanctification Orbs, Purity Seals, Ecclesiarchy Texts, Imperial Cult Symbols; Incentivise, Trained Assassin, Fly.

## Build 187 (`client/demo-ui-115.js`)
- Medikit: cíl v dosahu kontroly (viděté a do 1"), bez bonusu Comms Device.
- Holy Relic (Missionary) a Defend the Faith (Preacher) pro „benefitting from the Sermon“. Relikvii poznám podle zbraní (bez zbraně melee brazier).
- Null Skull, Cherub a Cult Icon při kontrole markerů, Conversion Field, Spread the Word (Severe), Sanctification Rack.
- Miracle (Miraculist), Merciless Castigation a Fanatical Retribution (Persecutor).
- Commanding Declamation (Confessor): dotaz jednou za bitvu, když nepřítel do 6" a vidětý chce provést akci; D6 > APL zruší akci (AP se nevrací, counteract končí). Jen se zapnutými reakcemi, ne proti NPO.

## Nehotovo
- Lead the Procession (Confessor), Bladed Stance (Death Cult Assassin), Schola Progenium Disciplinarian (Drill Abbot), Cherub: žádné zaměření pod Conceal v krytu, Imperial Cult Devotion (Reliquant).
- Miracle nezahazuje zbylé kostky samostatně (zranění akce je už odečteno); volný Dash / Fall Back po Miracle a druhý Fight Persecutora mají dosah 2" a v panelu je nadpis „Canoptek Control“ (volné akce sdílí panel).
- Stav Blaze u více hráčů najednou (token každého hráče se ruší společně).
