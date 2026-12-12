"use client";

import Link from "next/link";
import { useEffect, useId, useState } from "react";
import { getBrowserClient, useSessionUser } from "@/lib/supabase/client";

const labels: Record<number, string> = {
  0.5: "Muy malo",
  1: "Malo",
  1.5: "Flojo",
  2: "Regular",
  2.5: "Pasable",
  3: "Bien",
  3.5: "Muy bien",
  4: "Genial",
  4.5: "Brillante",
  5: "Obra maestra",
};

const fmt = (v: number) => String(v).replace(".", ",");

/**
 * Entrada de calificación con 5 estrellas en medias.
 * - final: nota oficial de un stream terminado (de 0,5 a 5), una por usuario y editable.
 * - live: voto del termómetro (de 1 a 5, una vez cada 5 minutos; lo impone la base de datos).
 * Sin sesión, el botón lleva a Entrar. Sin Supabase (demo) no guarda nada.
 */
export function RateInput({
  mode,
  streamUuid,
  onSaved,
  kind = "stream",
  label,
}: {
  mode: "final" | "live";
  /** UUID de lo que se califica: un stream o, con kind="moment", un momento. */
  streamUuid?: string;
  onSaved?: () => void;
  kind?: "stream" | "moment";
  label?: string;
}) {
  const id = useId();
  const user = useSessionUser();
  const min = mode === "live" ? 1 : 0.5;
  const step = mode === "live" ? 1 : 0.5;
  const [value, setValue] = useState(0);
  const [saved, setSaved] = useState(0);
  const [bump, setBump] = useState(0);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  // Carga la nota que ya puso este usuario.
  useEffect(() => {
    const supabase = getBrowserClient();
    if (mode !== "final" || !supabase || !streamUuid || !user) return;
    supabase
      .from("ratings")
      .select("score")
      .eq("user_id", user.id)
      .eq("kind", kind)
      .eq("target_id", streamUuid)
      .maybeSingle()
      .then(({ data }) => {
        if (data) {
          setValue(Number(data.score));
          setSaved(Number(data.score));
        }
      });
  }, [mode, streamUuid, user, kind]);

  async function save() {
    const supabase = getBrowserClient();
    if (!supabase || !streamUuid || !user || !value) return;
    setBusy(true);
    setMessage("");
    const { error } =
      mode === "final"
        ? await supabase
            .from("ratings")
            .upsert({ user_id: user.id, kind, target_id: streamUuid, score: value }, { onConflict: "user_id,kind,target_id" })
        : await supabase.from("live_votes").insert({ stream_id: streamUuid, user_id: user.id, score: value });
    setBusy(false);
    if (error) {
      setMessage(error.message.includes("5 minutos") ? "Ya votaste hace poco. Puedes votar una vez cada 5 minutos." : "No se pudo guardar. Inténtalo de nuevo.");
      return;
    }
    setSaved(value);
    setMessage(mode === "final" ? "Nota guardada." : "Voto enviado. Gracias.");
    onSaved?.();
  }

  const canSave = Boolean(streamUuid && user);
  const hint = value ? labels[value] : mode === "live" ? "Puedes votar una vez cada 5 minutos." : "Toca o arrastra sobre las estrellas.";

  return (
    <div style={{ display: "grid", gap: "var(--space-2)" }}>
      <label htmlFor={id} style={{ fontWeight: 700, fontSize: 14 }}>
        {label ?? (mode === "live" ? "¿Cómo va el directo ahora?" : saved ? "Tu nota" : kind === "moment" ? "Califica este momento" : "Califica este stream")}
      </label>
      <div className="ss-rate">
        <div className="ss-rate__track">
          <input
            id={id}
            type="range"
            min={min}
            max={5}
            step={step}
            value={value || min}
            aria-valuetext={value ? `${fmt(value)} estrellas, ${labels[value] ?? ""}` : "Sin calificar"}
            onChange={(e) => {
              setValue(Number(e.target.value));
              setBump((n) => n + 1);
              setMessage("");
            }}
          />
          <span
            key={bump}
            className={bump ? "ss-stars ss-pop" : "ss-stars"}
            style={{ ["--val" as string]: value, ["--size" as string]: "40px" }}
            aria-hidden="true"
          />
        </div>
        <output htmlFor={id} className="ss-rate__out">
          {value ? fmt(value) : "–"}
        </output>
      </div>
      <span role="status" aria-live="polite" className="ss-muted" style={{ fontSize: 13, minHeight: 18 }}>
        {message || hint}
      </span>
      {canSave ? (
        <button
          type="button"
          className="ss-btn ss-btn--primary"
          onClick={save}
          disabled={!value || busy || (mode === "final" && value === saved)}
        >
          {busy ? "Guardando…" : mode === "live" ? "Enviar voto" : saved ? "Cambiar nota" : "Guardar nota"}
        </button>
      ) : streamUuid && user === undefined ? null : (
        <Link
          href="/entrar"
          className="ss-btn ss-btn--secondary"
          aria-disabled={!value}
          tabIndex={value ? undefined : -1}
          style={value ? undefined : { pointerEvents: "none" }}
        >
          {streamUuid ? "Entra para guardar tu voto" : "Disponible al conectar la base de datos"}
        </Link>
      )}
    </div>
  );
}
