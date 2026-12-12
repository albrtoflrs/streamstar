#!/usr/bin/env bash
# Construye la versión estática para GitHub Pages en ./out
# GitHub Pages no ejecuta código de servidor, así que esta copia de trabajo
# quita lo que lo necesita (proxy de sesión y rutas de login) antes de compilar.
# Úsalo solo en CI o en una copia: borra archivos del árbol de trabajo.
set -euo pipefail

rm -f src/proxy.ts
rm -rf src/app/auth

GITHUB_PAGES=true npx next build
touch out/.nojekyll
