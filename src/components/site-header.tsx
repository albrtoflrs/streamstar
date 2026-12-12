import { asset } from "@/lib/asset";
import Link from "next/link";
import { Suspense } from "react";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { getCurrentUser } from "@/lib/supabase/server";
import { Avatar } from "./ui";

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

function SignInLink() {
  return (
    <Link href="/entrar" className="ss-btn ss-btn--primary ss-btn--sm">
      Entrar
    </Link>
  );
}

/** Lee la sesión: va dentro de <Suspense> para no frenar el resto de la página. */
async function UserMenu() {
  const user = await getCurrentUser();
  if (!user) return <SignInLink />;
  const initials = user.name.slice(0, 2).toUpperCase();
  return (
    <div style={{ display: "flex", alignItems: "center", gap: "var(--space-2)" }}>
      <span title={user.name}>
        <Avatar initials={initials} size={36} ring="brand" />
      </span>
      <form action="/auth/salir" method="post">
        <button type="submit" className="ss-btn ss-btn--ghost ss-btn--sm">
          Salir
        </button>
      </form>
    </div>
  );
}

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
          {isSupabaseConfigured ? (
            <Suspense fallback={<SignInLink />}>
              <UserMenu />
            </Suspense>
          ) : (
            <SignInLink />
          )}
        </div>
      </div>
    </header>
  );
}
