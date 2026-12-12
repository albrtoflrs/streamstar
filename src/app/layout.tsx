import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { CookieBanner } from "@/components/cookie-banner";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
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
