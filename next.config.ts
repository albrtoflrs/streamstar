import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV === "development";

/**
 * Modo GitHub Pages: exporta la web como archivos estáticos en /out.
 * Lo activa el flujo .github/workflows/pages.yml con GITHUB_PAGES=true.
 * En Pages no hay servidor ni cabeceras propias; el login y los votos van del navegador a Supabase.
 */
const isPages = process.env.GITHUB_PAGES === "true";
const basePath = isPages ? process.env.PAGES_BASE_PATH ?? "/streamstar" : "";

// Origen de Supabase (API REST, Auth y Realtime). Vacío hasta configurar las variables.
const supabaseOrigin = process.env.NEXT_PUBLIC_SUPABASE_URL ? new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).origin : "";
const supabaseWs = supabaseOrigin.replace(/^https:/, "wss:");

/**
 * Política de seguridad de contenido.
 * - Scripts: propios más 'unsafe-inline'. Next.js mete en el HTML estático pequeños scripts
 *   con los datos de la página, distintos en cada una, así que no se pueden fijar por hash.
 *   La alternativa (nonces) obliga a renderizar cada página en el servidor. Hay que
 *   revisarlo antes del lanzamiento, cuando haya contenido de usuarios en las páginas.
 * - Estilos: 'unsafe-inline' porque los componentes usan atributos style; no ejecuta código.
 * - frame-src: solo los reproductores oficiales de cada plataforma.
 */
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  `img-src 'self' data: blob: https://static-cdn.jtvnw.net https://i.ytimg.com https://lh3.googleusercontent.com https://files.kick.com${supabaseOrigin ? ` ${supabaseOrigin}` : ""}`,
  "font-src 'self'",
  `connect-src 'self' https://www.youtube.com${supabaseOrigin ? ` ${supabaseOrigin} ${supabaseWs}` : ""}`,
  "frame-src https://player.twitch.tv https://www.youtube-nocookie.com https://player.kick.com",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  "upgrade-insecure-requests",
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  // HSTS sin "preload": añadirlo es casi irreversible; solo cuando el dominio definitivo esté listo.
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
];

const turbopack: NextConfig["turbopack"] = {
  rules: {
    "*.css": {
      loaders: ["@tailwindcss/turbopack"],
      as: "*.css",
    },
  },
};

// Las páginas se generan estáticas al compilar, igual que en GitHub Pages; lo que cambia
// a menudo (notas al día, termómetro, reseñas, sesión) lo carga el navegador desde Supabase.
const serverConfig: NextConfig = {
  trailingSlash: true,
  poweredByHeader: false,
  turbopack,
  async headers() {
    return [{ source: "/(.*)", headers: securityHeaders }];
  },
};

const pagesConfig: NextConfig = {
  output: "export",
  basePath,
  trailingSlash: true,
  images: { unoptimized: true },
  env: { NEXT_PUBLIC_BASE_PATH: basePath },
  turbopack,
};

export default isPages ? pagesConfig : serverConfig;
