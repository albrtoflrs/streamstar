"use client";

import { useState } from "react";
import { getBrowserClient, useSessionUser } from "@/lib/supabase/client";

/** Quien añadió un directo puede marcarlo como terminado (se cierra solo a las 12 horas). */
export function EndLiveButton({ slug, addedBy }: { slug: string; addedBy: string }) {
  const user = useSessionUser();
  const [state, setState] = useState<"idle" | "saving" | "done" | "error">("idle");
  if (!user || user.id !== addedBy) return null;

  async function end() {
    const db = getBrowserClient();
    if (!db) return;
    setState("saving");
    const { error } = await db.rpc("end_live_stream", { p_slug: slug });
    setState(error ? "error" : "done");
    if (!error) window.setTimeout(() => window.location.reload(), 800);
  }

  return (
    <div style={{ display: "grid", gap: 6 }}>
      <button type="button" className="ss-btn ss-btn--secondary ss-btn--sm" onClick={end} disabled={state === "saving" || state === "done"}>
        {state === "done" ? "Directo cerrado" : state === "saving" ? "Cerrando…" : "Ya terminó el directo"}
      </button>
      <span className="ss-muted" style={{ fontSize: 13 }} role="status">
        {state === "error" ? "No se pudo cerrar. Inténtalo de nuevo." : "Al cerrarlo se abre la nota oficial."}
      </span>
    </div>
  );
}
