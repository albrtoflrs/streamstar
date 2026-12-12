/**
 * Dirección pública de la web. En GitHub Pages: https://albrtoflrs.github.io + /streamstar.
 * Con dominio propio, define NEXT_PUBLIC_SITE_ORIGIN (por ejemplo https://streamstar.app) y PAGES_BASE_PATH vacío.
 */
export const siteOrigin = (process.env.NEXT_PUBLIC_SITE_ORIGIN ?? "https://albrtoflrs.github.io").replace(/\/$/, "");
export const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

/** URL absoluta de una ruta interna, con el prefijo de GitHub Pages si lo hay. */
export function absoluteUrl(path: string): string {
  return `${siteOrigin}${basePath}${path.startsWith("/") ? path : `/${path}`}`;
}

/** Imagen para compartir en redes (public/og.png, 1200×630). */
export const ogImage = { url: absoluteUrl("/og.png"), width: 1200, height: 630, alt: "StreamStar · Califica. Reseña. Revive." };
