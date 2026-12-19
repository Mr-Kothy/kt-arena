#!/bin/bash
# Double-click: starts a local server for the latest built game (dist/) and opens it in the browser.
cd "$(dirname "$0")" || exit 1
PORT=8080
if [ ! -f dist/kt-arena-demo-3d.html ]; then echo "dist/kt-arena-demo-3d.html neexistuje - napiš mi, ať hru přestavím."; read -n 1; exit 1; fi
if lsof -ti tcp:$PORT >/dev/null 2>&1; then open "http://localhost:$PORT"; exit 0; fi
(sleep 1; open "http://localhost:$PORT") &
echo "KT Arena běží na http://localhost:$PORT  (zavři toto okno pro vypnutí)"
exec /usr/bin/python3 tools/serve.py $PORT
