"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import type { Provider } from "@supabase/supabase-js";
import { getBrowserClient, useSessionUser } from "@/lib/supabase/client";
import { MailIcon } from "@/components/icons";

type Status = { kind: "idle" } | { kind: "sending" } | { kind: "sent"; email: string } | { kind: "error"; message: string };

const providers: Array<{ id: Provider; label: string; dot: string }> = [
  { id: "google", label: "Continuar con Google o YouTube", dot: "var(--youtube)" },
  { id: "twitch", label: "Continuar con Twitch", dot: "var(--twitch)" },
];

// Proveedores activados en Supabase (Authentication → Sign In / Providers), separados por comas.
// Los que no estén aquí se muestran como "(pronto)" para no mandar a nadie a una página de error.
const activeProviders = new Set((process.env.NEXT_PUBLIC_AUTH_PROVIDERS ?? "").split(",").map((s) => s.trim()).filter(Boolean));

export function LoginForm({ enabled }: { enabled: boolean }) {
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const router = useRouter();
  const user = useSessionUser();

  // Al volver del login (?code=...) el cliente guarda la sesión solo; entonces vamos al inicio.
  useEffect(() => {
    if (user) router.replace("/");
  }, [user, router]);

  // Si Supabase devuelve un error en la URL (enlace caducado, ya usado...), lo explicamos.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search + "&" + window.location.hash.slice(1));
    if (!params.get("error") && !params.get("error_code")) return;
    const code = params.get("error_code") ?? "";
    const message = code === "otp_expired"
      ? "El enlace caducó o ya se usó. Pide uno nuevo."
      : "No se pudo completar el inicio de sesión. Pide un enlace nuevo.";
    window.history.replaceState(null, "", window.location.pathname);
    queueMicrotask(() => setStatus({ kind: "error", message }));
  }, []);

  // Vuelta a esta misma página: funciona igual en Vercel y en GitHub Pages (con su prefijo).
  const callback = () => `${window.location.origin}${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/entrar/`;

  async function signInWith(provider: Provider) {
    const supabase = getBrowserClient();
    if (!supabase) return;
    const { error } = await supabase.auth.signInWithOAuth({ provider, options: { redirectTo: callback() } });
    if (error) setStatus({ kind: "error", message: "No se pudo abrir el inicio de sesión. Inténtalo de nuevo." });
  }

  async function signInWithEmail(formData: FormData) {
    const email = String(formData.get("email") ?? "").trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setStatus({ kind: "error", message: "Escribe un email válido." });
      return;
    }
    setStatus({ kind: "sending" });
    const supabase = getBrowserClient();
    if (!supabase) return;
    const { error } = await supabase.auth.signInWithOtp({ email, options: { emailRedirectTo: callback() } });
    setStatus(error ? { kind: "error", message: "No se pudo enviar el enlace. Inténtalo en unos minutos." } : { kind: "sent", email });
  }

  return (
    <div style={{ display: "grid", gap: "var(--space-4)" }}>
      {providers.map((p) => {
        const active = activeProviders.has(p.id);
        return (
          <button key={p.id} type="button" className="ss-btn ss-btn--secondary" disabled={!enabled || !active} onClick={() => signInWith(p.id)}>
            <span aria-hidden="true" style={{ width: 10, height: 10, borderRadius: 999, background: p.dot }} />
            {p.label}
            {!active && " (pronto)"}
          </button>
        );
      })}
      <button type="button" className="ss-btn ss-btn--secondary" disabled title="Kick todavía no está disponible como inicio de sesión">
        <span aria-hidden="true" style={{ width: 10, height: 10, borderRadius: 999, background: "var(--kick)" }} />
        Continuar con Kick (pronto)
      </button>

      <div role="separator" className="ss-muted" style={{ display: "flex", alignItems: "center", gap: 12, fontSize: 13 }}>
        <span style={{ flex: 1, height: 1, background: "var(--line)" }} />o con tu email
        <span style={{ flex: 1, height: 1, background: "var(--line)" }} />
      </div>

      <form action={signInWithEmail} className="ss-field" style={{ maxWidth: "none" }}>
        <label htmlFor="email">Email</label>
        <div className="ss-input">
          <MailIcon />
          <input id="email" name="email" type="email" autoComplete="email" inputMode="email" placeholder="tu@email.com" required disabled={!enabled} />
        </div>
        <button type="submit" className="ss-btn ss-btn--primary" disabled={!enabled || status.kind === "sending"}>
          {status.kind === "sending" ? "Enviando…" : "Enviarme un enlace para entrar"}
        </button>
      </form>

      <p role="status" aria-live="polite" style={{ margin: 0, minHeight: 20, fontSize: 14, color: status.kind === "error" ? "var(--cherry-text)" : "var(--ink-muted)" }}>
        {status.kind === "sent" && `Te enviamos un enlace a ${status.email}. Ábrelo en este dispositivo.`}
        {status.kind === "error" && status.message}
      </p>
    </div>
  );
}
