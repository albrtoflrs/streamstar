import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { CookieBanner } from "@/components/cookie-banner";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { absoluteUrl, ogImage, siteOrigin } from "@/lib/site";
import "./globals.css";

const figtree = localFont({
  src: "../fonts/Figtree-Variable.woff2",
  weight: "300 900",
  variable: "--font-figtree",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "StreamStar · Califica. Reseña. Revive.",
    template: "%s · StreamStar",
  },
  description:
    "Califica, reseña y revive los mejores streams, momentos y clips de tus creadores favoritos de Twitch, YouTube y Kick.",
  applicationName: "StreamStar",
  metadataBase: new URL(siteOrigin),
  openGraph: {
    type: "website",
    siteName: "StreamStar",
    locale: "es_ES",
    images: [ogImage],
  },
  twitter: { card: "summary_large_image", images: [ogImage.url] },
};

/** Datos estructurados del sitio (schema.org). */
const jsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "StreamStar",
  url: absoluteUrl("/"),
  inLanguage: "es",
  description: "Califica, reseña y revive los mejores streams, momentos y clips de Twitch, YouTube y Kick.",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#0a0a0a" },
    { media: "(prefers-color-scheme: light)", color: "#f6efe6" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es" className={figtree.variable}>
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
        <a href="#contenido" className="ss-skip">
          Saltar al contenido
        </a>
        <SiteHeader />
        <main id="contenido" style={{ flex: 1 }}>
          {children}
        </main>
        <SiteFooter />
        <CookieBanner />
      </body>
    </html>
  );
}
