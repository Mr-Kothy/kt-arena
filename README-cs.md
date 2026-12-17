# KT Arena – lokální spuštění

1. Demo bez instalace: otevři `kt-arena-demo-3d.html` v prohlížeči (dvojklik). Funguje i na mobilu.
2. Testy (Node 20+): `node --test tests/`
3. Znovu sestavit demo ze zdrojů: `node tools/build-demo.mjs` -> `dist/kt-arena-demo-3d.html`

Editor terénu je v demu pod tlačítkem „Editor terénu“. Rozložení se ukládá v prohlížeči (localStorage)
a jde exportovat / importovat jako JSON. Data kusů a výchozí rozložení jsou v `content/kt3/killzones/volkus.js`.
Rozměry kusů a rozložení jsou předběžné, ne oficiální mapa.
