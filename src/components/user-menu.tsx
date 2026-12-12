"use client";

import Link from "next/link";
import { getBrowserClient, useSessionUser } from "@/lib/supabase/client";
import { Avatar } from "./ui";

/** Botón Entrar, o avatar y Salir cuando hay sesión. Funciona sin servidor. */
export function UserMenu() {
  const user = useSessionUser();

  if (!user) {
    return (
      <Link href="/entrar" className="ss-btn ss-btn--primary ss-btn--sm" aria-busy={user === undefined}>
        Entrar
      </Link>
    );
  }

  return (
    <div style={{ display: "flex", alignItems: "center", gap: "var(--space-2)" }}>
      <span title={user.name}>
        <Avatar initials={user.initials} size={36} ring="brand" />
      </span>
      <button type="button" className="ss-btn ss-btn--ghost ss-btn--sm" onClick={() => getBrowserClient()?.auth.signOut()}>
        Salir
      </button>
    </div>
  );
}
