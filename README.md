# StreamStar

**Califica. Reseña. Revive.** Una web para calificar, reseñar y revivir streams, momentos y clips de creadores de Twitch, YouTube y Kick, al estilo de Letterboxd e IMDb.

Esta es la base de la web: el diseño de la marca, las páginas principales con datos de demostración (creadores ficticios), el esquema de la base de datos y el inicio de sesión listo para conectar.

## Tecnología

| Pieza | Qué es |
| --- | --- |
| [Next.js 16](https://nextjs.org) | La web (React, App Router, Cache Components) |
| [Supabase](https://supabase.com) | Base de datos Postgres, inicio de sesión y votos en tiempo real |
| [Vercel](https://vercel.com) | Publica la web cada vez que se sube un cambio a GitHub |
| Tailwind CSS 4 | Utilidades de diseño conectadas a los tokens de la marca |

## Estructura

```
src/
  app/                 Páginas
    page.tsx             Inicio: en directo, lo mejor de la semana, momentos
    en-directo/          Todos los directos con su termómetro
    rankings/            Top streams y top creadores
    creador/[slug]/      Perfil de creador
    stream/[id]/         Página de stream: reproductor, nota, termómetro, reseñas
    entrar/              Inicio de sesión (Google/YouTube, Twitch, email) y vuelta del login
  components/          Tarjetas, estrellas, nota, termómetro, reproductor, estados vacíos
  lib/catalog.ts       Catálogo: Supabase al compilar, o datos de demostración sin variables
  lib/supabase/        Lectura del catálogo y cliente del navegador (sesión, notas, reseñas)
  styles/              Componentes del sistema de diseño
public/brand/          Logos de StreamStar
supabase/migrations/   Esquema de la base de datos con seguridad por filas (RLS)
```

## Publicar en GitHub Pages (versión de demostración)

GitHub Pages solo sirve archivos estáticos. La web funciona igual porque el catálogo se lee de Supabase al compilar y el login, las notas, el termómetro y las reseñas van del navegador a Supabase. Lo que no hay en Pages son las cabeceras de seguridad de `next.config.ts`.

El catálogo y los rankings se recompilan al fusionar en `main` y cada 6 horas.

1. En GitHub, abre el repositorio → **Settings → Pages**.
2. En **Build and deployment → Source**, elige **Deploy from a branch**.
3. En **Branch**, elige `gh-pages` y la carpeta `/ (root)`, y pulsa **Save**.
4. En uno o dos minutos la web queda en `https://albrtoflrs.github.io/streamstar/`.

Cada cambio que llega a `main` se vuelve a publicar solo.

El flujo `.github/workflows/pages.yml` ejecuta `scripts/build-pages.sh`, que exporta la web a `out/` con el prefijo `/streamstar` y la sube a la rama `gh-pages`.

## Publicar en Vercel (desde el móvil)

1. Entra en [vercel.com](https://vercel.com) con tu cuenta de GitHub.
2. **Add New → Project** y elige el repositorio `streamstar`.
3. Framework: Next.js (lo detecta solo). No cambies nada más y pulsa **Deploy**.
4. Sin variables de entorno la web funciona en modo demostración; el botón Entrar queda desactivado.

## Conectar Supabase

1. Crea un proyecto en [supabase.com](https://supabase.com/dashboard).
2. En **SQL Editor**, ejecuta en orden los archivos de `supabase/migrations/` y, si quieres datos de prueba, `supabase/seed.sql`.
3. En **Project Settings → API**, copia la URL y la clave publicable.
4. En Vercel, **Settings → Environment Variables**, crea las dos variables de `.env.example` y vuelve a desplegar.
5. En Supabase, **Authentication → URL Configuration**:
   - Site URL: la dirección de tu web en Vercel.
   - Redirect URLs: `https://TU-DOMINIO/entrar/` (en GitHub Pages: `https://albrtoflrs.github.io/streamstar/entrar/`).
6. En **Authentication → Providers**, activa:
   - **Email** (enlace mágico).
   - **Google**: credenciales OAuth de Google Cloud. Sirve también para cuentas de YouTube.
   - **Twitch**: crea una app en [dev.twitch.tv/console](https://dev.twitch.tv/console) con la URL de retorno que muestra Supabase.
   - **Kick**: Supabase admite proveedores OAuth personalizados ([guía](https://supabase.com/docs/guides/auth/custom-oauth-providers)). Se añadirá como `custom:kick` en un paso siguiente.

## Desarrollo en un ordenador (opcional)

```bash
npm install
cp .env.example .env.local   # y rellena los valores
npm run dev                  # http://localhost:3000
npm run build && npm start   # versión de producción
npm run lint
```

## Seguridad

- Cabeceras en `next.config.ts`: CSP, HSTS (sin `preload`), `nosniff`, `Referrer-Policy`, `Permissions-Policy` y bloqueo de iframes ajenos (`frame-ancestors 'none'`).
- La CSP solo permite insertar los reproductores oficiales de Twitch, YouTube (sin cookies) y Kick.
- `script-src` incluye `'unsafe-inline'`: Next.js mete en las páginas estáticas scripts pequeños con los datos de cada página. Quitarlo exige nonces y renderizar cada página en el servidor. Se revisará antes del lanzamiento.
- Las páginas se generan estáticas en las dos formas de publicar; no hay sesión en el servidor.
- El reproductor no carga nada de la plataforma hasta que el usuario pulsa Reproducir.
- Todas las tablas tienen Row Level Security. El catálogo es de lectura pública; cada usuario solo escribe sus notas, reseñas, votos y seguimientos. La base de datos impone las reglas clave: nota oficial solo al terminar el stream y un voto del termómetro cada 5 minutos.
- La clave secreta de Supabase nunca va al navegador.

## Pendiente

- Importar canales, directos, VODs y clips desde las APIs de Twitch, YouTube y Kick.
- Comentarios, me gusta en reseñas, momentos creados por usuarios y seguir creadores.
- Termómetro en tiempo real (ahora se actualiza cada minuto) y agregados por minuto en la base de datos.
- Textos legales (privacidad, cookies, términos) y banner de consentimiento, revisados por un abogado.
- Dominio definitivo.

## Textos legales

Las páginas `/terminos`, `/normas`, `/privacidad`, `/cookies` y `/aviso-legal` toman los datos del responsable de `src/lib/legal.ts`. Sustituye allí los marcadores `{{TITULAR_NOMBRE}}`, `{{TITULAR_DOCUMENTO}}`, `{{TITULAR_DOMICILIO}}`, `{{TITULAR_PAIS}}` y `{{TITULAR_EMAIL}}`. Si cambias las cookies, sube `COOKIE_POLICY_VERSION` para volver a preguntar.

Son una base profesional, no asesoría jurídica: revísalos con un abogado de tu país antes de abrir la web al público.

## SEO

- `sitemap.xml` se genera al compilar con todas las páginas fijas, creadores y streams. Envíalo en Google Search Console: `https://albrtoflrs.github.io/streamstar/sitemap.xml`.
- `robots.txt` solo tiene efecto con dominio propio (los buscadores lo leen en la raíz del dominio). Para usar uno, define `NEXT_PUBLIC_SITE_ORIGIN` y deja `PAGES_BASE_PATH` vacío.
- Imagen para compartir: `public/og.png` (1200×630). Cada stream y creador tiene título, descripción y URL canónica propios.
