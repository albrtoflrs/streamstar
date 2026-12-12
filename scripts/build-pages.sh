#!/usr/bin/env bash
# Construye la versión estática para GitHub Pages en ./out
# Toda la web es compatible con la exportación estática: el catálogo se lee al
# compilar y la sesión, las notas y las reseñas las gestiona el navegador.
set -euo pipefail

GITHUB_PAGES=true npx next build
touch out/.nojekyll
