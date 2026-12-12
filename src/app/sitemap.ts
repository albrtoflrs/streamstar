import type { MetadataRoute } from "next";
import { getAllStreamIds, getCreators } from "@/lib/catalog";
import { absoluteUrl } from "@/lib/site";

export const dynamic = "force-static";

/** Mapa del sitio: páginas fijas, creadores y streams del catálogo en el momento de compilar. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [creators, streamIds] = await Promise.all([getCreators(), getAllStreamIds()]);
  const fixed = ["/", "/en-directo/", "/rankings/", "/terminos/", "/normas/", "/privacidad/", "/cookies/", "/aviso-legal/"];
  return [
    ...fixed.map((p) => ({ url: absoluteUrl(p), changeFrequency: p === "/" || p === "/en-directo/" ? ("hourly" as const) : ("monthly" as const) })),
    ...creators.map((c) => ({ url: absoluteUrl(`/creador/${c.slug}/`), changeFrequency: "daily" as const })),
    ...streamIds.map((id) => ({ url: absoluteUrl(`/stream/${id}/`), changeFrequency: "daily" as const })),
  ];
}
