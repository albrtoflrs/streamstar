"use client";

import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";
import { useEffect, useState } from "react";
import { isSupabaseConfigured, supabasePublishableKey, supabaseUrl } from "./env";

let client: SupabaseClient | undefined;

/**
 * Cliente de Supabase del navegador (uno por pestaña).
 * Detecta solo el código de vuelta del login (?code=...) y guarda la sesión,
 * así que funciona también en GitHub Pages, sin servidor.
 */
export function getBrowserClient(): SupabaseClient | null {
  if (!isSupabaseConfigured) return null;
  client ??= createBrowserClient(supabaseUrl, supabasePublishableKey);
  return client;
}

export type SessionUser = { id: string; name: string; initials: string };

function toSessionUser(user: { id: string; email?: string; user_metadata?: Record<string, unknown> }): SessionUser {
  const meta = user.user_metadata ?? {};
  const name =
    (typeof meta.full_name === "string" && meta.full_name) ||
    (typeof meta.name === "string" && meta.name) ||
    (user.email ? user.email.split("@")[0] : "") ||
    "Tu cuenta";
  return { id: user.id, name, initials: name.slice(0, 2).toUpperCase() };
}

/**
 * Usuario con sesión en el navegador.
 * undefined = todavía comprobando; null = sin sesión.
 */
export function useSessionUser(): SessionUser | null | undefined {
  const [user, setUser] = useState<SessionUser | null | undefined>(isSupabaseConfigured ? undefined : null);

  useEffect(() => {
    const supabase = getBrowserClient();
    if (!supabase) return;
    let active = true;
    supabase.auth.getSession().then(({ data }) => {
      if (active) setUser(data.session ? toSessionUser(data.session.user) : null);
    });
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session ? toSessionUser(session.user) : null);
    });
    return () => {
      active = false;
      data.subscription.unsubscribe();
    };
  }, []);

  return user;
}
