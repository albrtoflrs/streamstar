import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/lib/site";

export const dynamic = "force-static";

/**
 * Los buscadores solo leen robots.txt en la raíz del dominio. En GitHub Pages
 * (albrtoflrs.github.io/streamstar) este archivo no se usa; servirá con dominio propio.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/perfil/", "/anadir/", "/moderacion/", "/entrar/"] },
    sitemap: absoluteUrl("/sitemap.xml"),
  };
}
