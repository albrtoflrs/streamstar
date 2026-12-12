"use client";

import Link from "next/link";
import { useState } from "react";
import { getBrowserClient, useSessionUser } from "@/lib/supabase/client";
import { FlagIcon } from "./icons";

export type ReportTarget = "review" | "comment" | "moment" | "profile" | "stream";

const reasons = [
  { value: "spam", label: "Spam o publicidad" },
  { value: "acoso", label: "Acoso o insultos" },
  { value: "odio", label: "Discurso de odio" },
  { value: "spoiler", label: "Spoiler sin avisar" },
  { value: "otro", label: "Otro motivo" },
];

/** Botón «Denunciar» con un formulario breve. Las denuncias llegan al panel de moderación. */
export function ReportButton({ type, targetId, compact = false }: { type: ReportTarget; targetId: string; compact?: boolean }) {
  const user = useSessionUser();
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("spam");
  const [details, setDetails] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error" | "dup">("idle");
  const [message, setMessage] = useState("");

  if (user === undefined) return null;
  if (state === "sent") {
    return (
      <span className="ss-muted" style={{ fontSize: 13 }} role="status">
        Gracias, lo revisaremos.
      </span>
    );
  }

  async function send(event: React.FormEvent) {
    event.preventDefault();
    const db = getBrowserClient();
    if (!db || !user) return;
    setState("sending");
    const { error } = await db
      .from("reports")
      .insert({ reporter_id: user.id, target_type: type, target_id: targetId, reason, details: details.trim() || null });
    if (!error) return setState("sent");
    if (error.code === "23505") {
      setState("dup");
      setMessage("Ya lo habías denunciado. Está pendiente de revisión.");
      return;
    }
    setState("error");
    setMessage(error.message.includes("límite") ? error.message : "No se pudo enviar la denuncia.");
  }

  const trigger = (
    <button type="button" className="ss-chipbtn" aria-expanded={open} onClick={() => setOpen((o) => !o)} title="Denunciar">
      <FlagIcon width={14} height={14} />
      {compact ? <span className="ss-sr">Denunciar</span> : "Denunciar"}
    </button>
  );

  if (!user) {
    return open ? (
      <span style={{ fontSize: 13 }}>
        <Link href="/entrar">Entra</Link> para denunciar.
      </span>
    ) : (
      trigger
    );
  }

  return (
    <>
      {trigger}
      {open && (
        <form onSubmit={send} className="ss-report" aria-label="Denunciar contenido">
          <fieldset style={{ border: 0, margin: 0, padding: 0, display: "grid", gap: 6 }}>
            <legend style={{ fontWeight: 700, fontSize: 14, marginBottom: 4 }}>¿Qué pasa?</legend>
            {reasons.map((r) => (
              <label key={r.value} style={{ display: "flex", gap: 8, alignItems: "center", fontSize: 14 }}>
                <input type="radio" name={`reason-${targetId}`} value={r.value} checked={reason === r.value} onChange={() => setReason(r.value)} />
                {r.label}
              </label>
            ))}
          </fieldset>
          <label htmlFor={`rd-${targetId}`} className="ss-sr">
            Detalles
          </label>
          <textarea
            id={`rd-${targetId}`}
            className="ss-textarea"
            rows={2}
            maxLength={500}
            value={details}
            onChange={(e) => setDetails(e.target.value)}
            placeholder="Detalles (opcional)"
          />
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
            <button type="submit" className="ss-btn ss-btn--secondary ss-btn--sm" disabled={state === "sending"}>
              {state === "sending" ? "Enviando…" : "Enviar denuncia"}
            </button>
            <button type="button" className="ss-btn ss-btn--ghost ss-btn--sm" onClick={() => setOpen(false)}>
              Cancelar
            </button>
          </div>
          {message && (
            <span role="alert" style={{ fontSize: 13, color: "var(--cherry-text)" }}>
              {message}
            </span>
          )}
        </form>
      )}
    </>
  );
}
