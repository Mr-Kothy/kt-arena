#!/bin/bash
# Double-click: starts a local server from the repo root and opens the terrain walkability page.
cd "$(dirname "$0")" || exit 1
PORT=8098
URL="http://localhost:$PORT/local/terrain-walk.html"
if lsof -ti tcp:$PORT >/dev/null 2>&1; then open "$URL"; exit 0; fi
(sleep 1; open "$URL") &
echo "Terén běží na $URL  (zavři toto okno pro vypnutí)"
exec /usr/bin/python3 -m http.server $PORT
