#!/bin/sh
# Regenera css/legacy.css (ver tailwind.config.js). Requiere red para npx la primera vez.
set -e
cd "$(dirname "$0")/../.."
${TAILWIND:-npx -y tailwindcss@3.4.16} -c scripts/legacy-css/tailwind.config.js -i scripts/legacy-css/in.css -o /tmp/legacy-tw.css --minify
{ printf '/* English Daily — estilos de las pantallas antiguas (subconjunto estático de Tailwind 3.4.16, MIT).\n * Generado; no editar a mano: ver scripts/legacy-css/tailwind.config.js. */\n'; cat scripts/legacy-css/vars.css /tmp/legacy-tw.css; } > css/legacy.css
