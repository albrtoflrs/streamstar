"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { PlatformBadge } from "@/components/ui";
import { platformLabel } from "@/lib/platforms";
import { handleFromName, parseStreamLink, youtubeInfo, type ParsedLink } from "@/lib/stream-links";
import { getBrowserClient, useSessionUser } from "@/lib/supabase/client";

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

function today() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function AddStreamForm() {
  const user = useSessionUser();
  const router = useRouter();
  const [link, setLink] = useState("");
  const [parsed, setParsed] = useState<ParsedLink | null>(null);
  const [linkError, setLinkError] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [channel, setChannel] = useState("");
  const [creatorName, setCreatorName] = useState("");
  const [live, setLive] = useState(false);
  const [date, setDate] = useState(today());
  const [category, setCategory] = useState("");
  const [status, setStatus] = useState<{ kind: "idle" | "looking" | "saving" } | { kind: "error"; message: string }>({ kind: "idle" });

  if (user === null) {
    return (
      <div className="ss-card" style={{ display: "grid", gap: "var(--space-3)", marginTop: "var(--space-5)" }}>
        <p style={{ margin: 0 }}>Necesitas una cuenta para añadir streams.</p>
        <Link href="/entrar" className="ss-btn ss-btn--primary" style={{ justifySelf: "start" }}>
          Entrar
        </Link>
      </div>
    );
  }

  async function onLink(value: string) {
    setLink(value);
    setStatus({ kind: "idle" });
    if (!value.trim()) {
      setParsed(null);
      setLinkError(null);
      return;
    }
    const result = parseStreamLink(value);
    if ("error" in result) {
      setParsed(null);
      setLinkError(result.error);
      return;
    }
    setLinkError(null);
    setParsed(result);
    setLive(result.live ?? false);
    if (result.channel) {
      setChannel(result.channel);
      setCreatorName((n) => n || result.channel!);
    }
    if (result.platform === "youtube") {
      setStatus({ kind: "looking" });
      const info = await youtubeInfo(result.url);
      setStatus({ kind: "idle" });
      if (info) {
        setTitle((t) => t || info.title.slice(0, 140));
        setCreatorName((n) => n || info.author.slice(0, 60));
        setChannel((c) => c || info.handle || handleFromName(info.author));
      }
    }
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!parsed) return;
    const db = getBrowserClient();
    if (!db) return;
    const handle = channel.trim() || handleFromName(creatorName);
    if (!/^[A-Za-z0-9_.-]{2,40}$/.test(handle)) {
      setStatus({ kind: "error", message: "Escribe el nombre del canal tal como aparece en la plataforma (letras, números, _ . -)." });
      return;
    }
    setStatus({ kind: "saving" });
    const startedAt = live ? new Date().toISOString() : new Date(`${date}T12:00:00`).toISOString();
    const { data, error } = await db.rpc("submit_stream", {
      p_platform: parsed.platform,
      p_channel: handle,
      p_video_id: parsed.videoId ?? null,
      p_title: title,
      p_category: category || null,
      p_started_at: startedAt,
      p_is_live: live,
      p_source_url: parsed.url,
      p_creator_name: creatorName || handle,
    });
    if (error || typeof data !== "string") {
      const message = error?.message && !/^(JWT|permission|Failed)/i.test(error.message) ? error.message : "No se pudo añadir el stream. Inténtalo de nuevo.";
      setStatus({ kind: "error", message });
      return;
    }
    router.push(`/ver/?s=${data}`);
  }

  const liveFixed = parsed ? parsed.live !== null : false;
  const needsChannel = parsed && !parsed.channel;

  return (
    <form onSubmit={submit} style={{ display: "grid", gap: "var(--space-4)", marginTop: "var(--space-5)" }}>
      <div className="ss-field" style={{ maxWidth: "none" }}>
        <label htmlFor="as-link">Enlace</label>
        <input
          id="as-link"
          type="url"
          inputMode="url"
          value={link}
          onChange={(e) => onLink(e.target.value)}
          placeholder="https://www.twitch.tv/videos/…"
          required
          autoComplete="off"
          aria-describedby="as-link-hint"
          aria-invalid={Boolean(linkError)}
          style={fieldStyle}
        />
        <span id="as-link-hint" className="ss-field__hint" role="status" style={linkError ? { color: "var(--cherry-text)" } : undefined}>
          {linkError ??
            (parsed ? (
              <span style={{ display: "inline-flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
                <PlatformBadge platform={parsed.platform} />
                {parsed.live === true ? "Canal: se añadirá su directo" : parsed.live === false ? "Video grabado" : "Video de YouTube"}
                {status.kind === "looking" && " · buscando título…"}
              </span>
            ) : (
              "Canal en directo o video grabado de Twitch, YouTube o Kick."
            ))}
        </span>
      </div>

      {parsed && (
        <>
          <div className="ss-field" style={{ maxWidth: "none" }}>
            <label htmlFor="as-title">Título del stream</label>
            <input id="as-title" value={title} onChange={(e) => setTitle(e.target.value)} minLength={3} maxLength={140} required style={fieldStyle} />
          </div>

          <div className="ss-field" style={{ maxWidth: "none" }}>
            <label htmlFor="as-creator">Creador</label>
            <input id="as-creator" value={creatorName} onChange={(e) => setCreatorName(e.target.value)} minLength={2} maxLength={60} required style={fieldStyle} />
          </div>

          <div className="ss-field" style={{ maxWidth: "none" }}>
            <label htmlFor="as-channel">Canal en {platformLabel[parsed.platform]}</label>
            <input
              id="as-channel"
              value={channel}
              onChange={(e) => setChannel(e.target.value.trim())}
              readOnly={Boolean(parsed.channel)}
              required={Boolean(needsChannel)}
              placeholder={parsed.platform === "youtube" ? "@handle sin la @" : "nombre del canal"}
              autoCapitalize="none"
              spellCheck={false}
              aria-describedby="as-channel-hint"
              style={{ ...fieldStyle, opacity: parsed.channel ? 0.75 : 1 }}
            />
            <span id="as-channel-hint" className="ss-field__hint">
              {parsed.channel ? "Sacado del enlace." : "Así agrupamos los streams del mismo creador."}
            </span>
          </div>

          <label style={{ display: "flex", alignItems: "center", gap: "var(--space-2)", fontSize: 15 }}>
            <input type="checkbox" checked={live} onChange={(e) => setLive(e.target.checked)} disabled={liveFixed} style={{ width: 20, height: 20 }} />
            Está en directo ahora
          </label>

          {!live && (
            <div className="ss-field" style={{ maxWidth: 260 }}>
              <label htmlFor="as-date">Fecha de emisión</label>
              <input id="as-date" type="date" value={date} max={today()} onChange={(e) => setDate(e.target.value)} required style={fieldStyle} />
            </div>
          )}

          <div className="ss-field" style={{ maxWidth: "none" }}>
            <label htmlFor="as-category">Categoría (opcional)</label>
            <input id="as-category" value={category} onChange={(e) => setCategory(e.target.value)} maxLength={60} placeholder="Terror, Just Chatting, Fútbol…" style={fieldStyle} />
          </div>

          <div style={{ display: "flex", gap: "var(--space-3)", flexWrap: "wrap", alignItems: "center" }}>
            <button type="submit" className="ss-btn ss-btn--primary" disabled={status.kind === "saving" || status.kind === "looking" || !user}>
              {status.kind === "saving" ? "Publicando…" : "Publicar stream"}
            </button>
            <span className="ss-muted" style={{ fontSize: 13 }}>
              Máximo 20 al día. Los directos se cierran solos a las 12 horas.
            </span>
          </div>
        </>
      )}

      <p role="alert" style={{ margin: 0, minHeight: 20, fontSize: 14, color: "var(--cherry-text)" }}>
        {status.kind === "error" ? status.message : ""}
      </p>
    </form>
  );
}
