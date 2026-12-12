import { asset } from "@/lib/asset";
import Link from "next/link";
import { UserMenu } from "./user-menu";

function Logo() {
  return (
    <Link href="/" aria-label="StreamStar, inicio" className="ss-logo">
      <picture>
        <source srcSet={asset("/brand/mark-ink.svg")} media="(max-width: 520px) and (prefers-color-scheme: light)" />
        <source srcSet={asset("/brand/mark-cream.svg")} media="(max-width: 520px)" />
        <source srcSet={asset("/brand/lockup-on-light.svg")} media="(prefers-color-scheme: light)" />
        <img src={asset("/brand/lockup-on-dark.svg")} alt="StreamStar" width={147} height={40} className="ss-logo-load" />
      </picture>
    </Link>
  );
}

const nav = [
  { href: "/en-directo", label: "En directo" },
  { href: "/rankings", label: "Rankings" },
];

export function SiteHeader() {
  return (
    <header
      style={{
        position: "sticky",
        top: 0,
        zIndex: 20,
        background: "color-mix(in srgb, var(--bg-000) 88%, transparent)",
        backdropFilter: "blur(8px)",
        borderBottom: "1px solid var(--line)",
      }}
    >
      <div className="ss-container" style={{ display: "flex", alignItems: "center", gap: "var(--space-3)", minHeight: 64 }}>
        <Logo />
        <nav aria-label="Principal" className="ss-nav">
          {nav.map((item) => (
            <Link key={item.href} href={item.href} className="ss-btn ss-btn--ghost ss-btn--sm">
              {item.label}
            </Link>
          ))}
        </nav>
        <div style={{ marginLeft: "auto" }}>
          <UserMenu />
        </div>
      </div>
    </header>
  );
}
