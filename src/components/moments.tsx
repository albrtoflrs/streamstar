"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import type { Moment } from "@/lib/catalog";
import { formatRating, formatTimestamp } from "@/lib/format";
import { MIN_VOTES } from "@/lib/rules";
import { getBrowserClient, useSessionUser } from "@/lib/supabase/client";
import { ClockIcon } from "./icons";
import { seekTo } from "./player";
import { RateInput } from "./rate-input";
import { ReportButton } from "./report-button";
import { Stars } from "./ui";

type Item = Moment & { votes: number };

/** "1:22:05", "82:05" o "82" (minutos) → segundos. null si no se entiende. */
export function parseTimestamp(input: string): number | null {
  const text = input.trim();
  if (!text) return null;
  if (/^\d{1,3}$/.test(text)) return Number(text) * 60;
  const parts = text.split(":");
  if (parts.length < 2 || parts.length > 3 || parts.some((p) => !/^\d{1,3}$/.test(p))) return null;
  const nums = parts.map(Number);
  const [h, m, s] = nums.length === 3 ? nums : [0, nums[0], nums[1]];
  if (s > 59 || (nums.length === 3 && m > 59)) return null;
  return h * 3600 + m * 60 + s;
}

const durations = [
  { value: 30, label: "30 segundos" },
  { value: 60, label: "1 minuto" },
  { value: 120, label: "2 minutos" },
  { value: 300, label: "5 minutos" },
  { value: 600, label: "10 minutos" },
];

const fieldStyle = {
  font: "400 16px/24px var(--font-sans)",
  color: "var(--ink)",
  background: "var(--bg-200)",
  border: "1px solid var(--line-strong)",
  borderRadius: "var(--radius-md)",
  padding: "var(--space-3) var(--space-4)",
  width: "100%",
  minHeight: "var(--tap-min)",
} as const;

/**
 * Momentos de un stream: lista con su nota, salto al minuto en el reproductor,
 * calificación de cada momento y formulario para marcar uno nuevo.
 */
export function MomentsSection({ streamUuid, initial, canSeek }: { streamUuid?: string; initial: Moment[]; canSeek: boolean }) {
  const user = useSessionUser();
  const [items, setItems] = useState<Item[]>(initial.map((m) => ({ ...m, votes: 0 })));
  const [open, setOpen] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);

  const fetchItems = useCallback(async (): Promise<Item[] | null> => {
    const db = getBrowserClient();
    if (!db || !streamUuid) return null;
    const { data: rows } = await db.from("moments").select("id, title, start_seconds, end_seconds").eq("stream_id", streamUuid).order("start_seconds");
    if (!rows) return null;
    const ids = rows.map((r) => r.id);
    const { data: stats } = ids.length
      ? await db.from("rating_stats").select("target_id, average, votes").eq("kind", "moment").in("target_id", ids)
      : { data: [] as Array<{ target_id: string; average: number; votes: number }> };
    return rows.map((r) => {
      const st = stats?.find((x) => x.target_id === r.id);
      return { id: r.id, uuid: r.id, title: r.title, start: r.start_seconds, end: r.end_seconds, rating: st ? Number(st.average) : 0, votes: st?.votes ?? 0 };
    });
  }, [streamUuid]);

  const reload = useCallback(() => {
    fetchItems().then((next) => next && setItems(next));
  }, [fetchItems]);

  useEffect(() => {
    let active = true;
    fetchItems().then((next) => active && next && setItems(next));
    return () => {
      active = false;
    };
  }, [fetchItems]);

  return (
    <div style={{ display: "grid", gap: "var(--space-3)" }}>
      {items.length ? (
        <ul className="ss-moment-list">
          {items.map((m) => (
            <li key={m.id} className="ss-moment-item">
              <div className="ss-moment-item__row">
                {canSeek ? (
                  <button type="button" className="ss-moment" onClick={() => seekTo(m.start)} aria-label={`Ver desde ${formatTimestamp(m.start)}: ${m.title}`}>
                    <ClockIcon />
                    <span className="ss-num">{formatTimestamp(m.start)}</span>
                  </button>
                ) : (
                  <span className="ss-moment" style={{ cursor: "default" }}>
                    <ClockIcon />
                    <span className="ss-num">{formatTimestamp(m.start)}</span>
                  </span>
                )}
                <strong className="ss-moment-item__title">{m.title}</strong>
                <span className="ss-moment-item__score">
                  {m.votes >= MIN_VOTES ? (
                    <>
                      <Stars value={m.rating} size="sm" label={`${formatRating(m.rating)} de 5`} />
                      <span className="ss-num ss-muted" style={{ fontSize: 13 }}>
                        {formatRating(m.rating)}
                      </span>
                    </>
                  ) : (
                    <span className="ss-muted" style={{ fontSize: 13 }}>
                      {m.votes ? `${m.votes} ${m.votes === 1 ? "voto" : "votos"}` : "Sin votos"}
                    </span>
                  )}
                </span>
                {m.uuid && (
                  <button
                    type="button"
                    className="ss-btn ss-btn--ghost ss-btn--sm"
                    aria-expanded={open === m.id}
                    onClick={() => setOpen((o) => (o === m.id ? null : m.id))}
                  >
                    {open === m.id ? "Cerrar" : "Calificar"}
                  </button>
                )}
              </div>
              {open === m.id && m.uuid && (
                <div style={{ paddingTop: "var(--space-3)", display: "grid", gap: "var(--space-3)" }}>
                  <div style={{ maxWidth: 360 }}>
                    <RateInput mode="final" kind="moment" streamUuid={m.uuid} onSaved={reload} />
                  </div>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                    <ReportButton type="moment" targetId={m.uuid} />
                  </div>
                </div>
              )}
            </li>
          ))}
        </ul>
      ) : (
        <p className="ss-muted" style={{ margin: 0 }}>
          Todavía no hay momentos marcados en este stream.
        </p>
      )}

      {streamUuid &&
        (user ? (
          adding ? (
            <AddMoment
              streamUuid={streamUuid}
              userId={user.id}
              onCancel={() => setAdding(false)}
              onSaved={() => {
                setAdding(false);
                reload();
              }}
            />
          ) : (
            <button type="button" className="ss-btn ss-btn--secondary" style={{ justifySelf: "start" }} onClick={() => setAdding(true)}>
              + Marcar un momento
            </button>
          )
        ) : user === null ? (
          <p className="ss-muted" style={{ margin: 0, fontSize: 14 }}>
            <Link href="/entrar">Entra</Link> para marcar los mejores momentos.
          </p>
        ) : null)}
    </div>
  );
}

function AddMoment({ streamUuid, userId, onCancel, onSaved }: { streamUuid: string; userId: string; onCancel: () => void; onSaved: () => void }) {
  const [title, setTitle] = useState("");
  const [time, setTime] = useState("");
  const [duration, setDuration] = useState(60);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function save(event: React.FormEvent) {
    event.preventDefault();
    const start = parseTimestamp(time);
    if (start === null) {
      setError("Escribe el minuto como 1:22:05, 82:05 o solo los minutos (82).");
      return;
    }
    const db = getBrowserClient();
    if (!db) return;
    setSaving(true);
    setError(null);
    const { error: insertError } = await db
      .from("moments")
      .insert({ stream_id: streamUuid, title: title.trim(), start_seconds: start, end_seconds: start + duration, created_by: userId });
    setSaving(false);
    if (insertError) {
      setError(insertError.message.includes("límite") ? insertError.message : "No se pudo guardar el momento. Revisa el título (3 a 80 caracteres) e inténtalo de nuevo.");
      return;
    }
    onSaved();
  }

  return (
    <form onSubmit={save} className="ss-card" style={{ display: "grid", gap: "var(--space-3)", maxWidth: 520 }} aria-labelledby="mm-title">
      <h3 id="mm-title" style={{ margin: 0, font: "800 18px/24px var(--font-display)" }}>
        Marcar un momento
      </h3>
      <div className="ss-field" style={{ maxWidth: "none" }}>
        <label htmlFor="mm-name">Qué pasó</label>
        <input id="mm-name" value={title} onChange={(e) => setTitle(e.target.value)} minLength={3} maxLength={80} required placeholder="El susto del armario" style={fieldStyle} />
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "var(--space-3)" }}>
        <div className="ss-field">
          <label htmlFor="mm-time">Minuto</label>
          <input id="mm-time" value={time} onChange={(e) => setTime(e.target.value)} required inputMode="numeric" placeholder="1:22:05" aria-describedby="mm-time-hint" style={fieldStyle} />
          <span id="mm-time-hint" className="ss-field__hint">
            Desde el inicio del stream.
          </span>
        </div>
        <div className="ss-field">
          <label htmlFor="mm-dur">Duración</label>
          <select id="mm-dur" value={duration} onChange={(e) => setDuration(Number(e.target.value))} style={fieldStyle}>
            {durations.map((d) => (
              <option key={d.value} value={d.value}>
                {d.label}
              </option>
            ))}
          </select>
        </div>
      </div>
      <div style={{ display: "flex", gap: "var(--space-3)", flexWrap: "wrap" }}>
        <button type="submit" className="ss-btn ss-btn--primary" disabled={saving}>
          {saving ? "Guardando…" : "Guardar momento"}
        </button>
        <button type="button" className="ss-btn ss-btn--ghost" onClick={onCancel}>
          Cancelar
        </button>
      </div>
      <p role="alert" style={{ margin: 0, minHeight: 20, fontSize: 14, color: "var(--cherry-text)" }}>
        {error}
      </p>
    </form>
  );
}
