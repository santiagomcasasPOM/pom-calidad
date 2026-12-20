#!/bin/sh
# Sube la versión de la app en los tres lugares a la vez: app.js, sw.js y version.json.
# Uso: sh bump-version.sh 14
set -e
N="$1"; [ -n "$N" ] || { echo "Uso: sh bump-version.sh <número>"; exit 1; }
sed -i "s/var VERSION = 'v[0-9]*';/var VERSION = 'v$N';/" app.js
sed -i "s/var V = 'pom-calidad-v[0-9]*';/var V = 'pom-calidad-v$N';/" sw.js
printf '{"v":"v%s"}\n' "$N" > version.json
grep -h "VERSION = \|var V = " app.js sw.js; cat version.json
