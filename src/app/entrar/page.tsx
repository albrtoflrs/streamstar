import Link from "next/link";
import { asset } from "@/lib/asset";
import type { Metadata } from "next";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { LoginForm } from "./login-form";

export const metadata: Metadata = {
  title: "Entrar",
  description: "Entra en StreamStar para calificar, reseñar y seguir a tus creadores favoritos.",
  robots: { index: false },
};

export default function SignInPage() {
  return (
    <div className="ss-container" style={{ display: "grid", placeItems: "center", paddingBlock: "var(--space-7)" }}>
      <div className="ss-card" style={{ width: "100%", maxWidth: 440, padding: "var(--space-6) var(--space-5)", display: "grid", gap: "var(--space-5)" }}>
        <div style={{ display: "grid", gap: "var(--space-2)", textAlign: "center" }}>
          <picture style={{ justifySelf: "center" }}>
            <source srcSet={asset("/brand/mark-ink.svg")} media="(prefers-color-scheme: light)" />
            <img src={asset("/brand/mark-cream.svg")} alt="" width={56} height={56} className="ss-logo-load" />
          </picture>
          <h1 className="ss-h1" style={{ fontSize: 28, lineHeight: "32px" }}>
            Entra en StreamStar
          </h1>
          <p className="ss-muted" style={{ margin: 0 }}>
            Califica streams, escribe reseñas y sigue a tus creadores.
          </p>
        </div>
        {!isSupabaseConfigured && (
          <p className="ss-card" style={{ margin: 0, padding: "var(--space-3) var(--space-4)", background: "var(--bg-200)", fontSize: 14 }}>
            El inicio de sesión se activa al conectar Supabase. Los pasos están en el README del repositorio.
          </p>
        )}
        <LoginForm enabled={isSupabaseConfigured} />
        <p className="ss-muted" style={{ margin: 0, fontSize: 13, textAlign: "center" }}>
          Al entrar aceptas los <Link href="/terminos">términos de uso</Link> y las{" "}
          <Link href="/normas">normas de la comunidad</Link>. Así tratamos tus datos:{" "}
          <Link href="/privacidad">política de privacidad</Link>.
        </p>
      </div>
    </div>
  );
}
