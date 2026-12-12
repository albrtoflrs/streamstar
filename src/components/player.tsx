"use client";

import { useEffect, useRef, useState } from "react";
import { saveConsent, useConsent } from "@/lib/consent";
import { platformLabel, type Platform } from "@/lib/platforms";
import { formatTimestamp } from "@/lib/format";
import { PlayIcon } from "./icons";

/**
 * Reproductor con "fachada": no carga nada de la plataforma hasta que se toca
 * Reproducir. Si la persona no aceptó las cookies de reproductores, se le pregunta
 * antes de cargarlo y se le ofrece abrir el video en la plataforma.
 */
/** Evento para saltar a un minuto del video (lo lanzan los momentos). */
export const SEEK_EVENT = "ss-seek";

export function seekTo(seconds: number) {
  window.dispatchEvent(new CustomEvent<number>(SEEK_EVENT, { detail: seconds }));
}

function twitchTime(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  return `${h}h${m}m${s}s`;
}

function embedUrl(platform: Platform, embedId: string, live: boolean, start: number | null): string {
  const host = window.location.hostname;
  switch (platform) {
    case "twitch":
      return live
        ? `https://player.twitch.tv/?channel=${encodeURIComponent(embedId)}&parent=${host}`
        : `https://player.twitch.tv/?video=${encodeURIComponent(embedId)}&parent=${host}${start ? `&time=${twitchTime(start)}&autoplay=true` : ""}`;
    case "youtube":
      return `https://www.youtube-nocookie.com/embed/${encodeURIComponent(embedId)}${start ? `?start=${start}&autoplay=1` : ""}`;
    case "kick":
      return `https://player.kick.com/${encodeURIComponent(embedId)}`;
  }
}

function watchUrl(platform: Platform, embedId: string, live: boolean): string {
  switch (platform) {
    case "twitch":
      return live ? `https://www.twitch.tv/${encodeURIComponent(embedId)}` : `https://www.twitch.tv/videos/${encodeURIComponent(embedId)}`;
    case "youtube":
      return `https://www.youtube.com/watch?v=${encodeURIComponent(embedId)}`;
    case "kick":
      return `https://kick.com/${encodeURIComponent(embedId)}`;
  }
}

export function Player({ platform, embedId, live, title, sourceUrl }: { platform: Platform; embedId?: string; live: boolean; title: string; sourceUrl?: string }) {
  const [src, setSrc] = useState<string | null>(null);
  const [asking, setAsking] = useState(false);
  const [start, setStart] = useState<number | null>(null);
  const consent = useConsent();
  const name = platformLabel[platform];
  const box_ = useRef<HTMLDivElement>(null);
  const players = consent?.players ?? false;

  // ?t=123 en la URL: el reproductor empezará en ese segundo.
  useEffect(() => {
    const t = Number(new URLSearchParams(window.location.search).get("t"));
    if (Number.isInteger(t) && t > 0) queueMicrotask(() => setStart(t));
  }, []);

  // Al tocar un momento: saltar a ese segundo (cargando el reproductor si hace falta).
  useEffect(() => {
    const onSeek = (event: Event) => {
      const seconds = (event as CustomEvent<number>).detail;
      if (!embedId) return;
      setStart(seconds);
      box_.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      if (players || src) setSrc(embedUrl(platform, embedId, live, seconds));
      else setAsking(true);
    };
    window.addEventListener(SEEK_EVENT, onSeek);
    return () => window.removeEventListener(SEEK_EVENT, onSeek);
  }, [embedId, platform, live, players, src]);

  if (src) {
    return (
      <div ref={box_} className="ss-thumb" style={{ borderRadius: "var(--radius-lg)" }}>
        <iframe
          src={src}
          title={`${title} en ${name}`}
          allow="autoplay; fullscreen; picture-in-picture"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
          style={{ position: "absolute", inset: 0, width: "100%", height: "100%", border: 0 }}
        />
      </div>
    );
  }

  const box = { borderRadius: "var(--radius-lg)", alignContent: "center", justifyItems: "center", gap: "var(--space-3)" } as const;

  if (!embedId && sourceUrl) {
    return (
      <div className="ss-thumb" style={box}>
        <a className="ss-btn ss-btn--primary" href={sourceUrl} target="_blank" rel="noopener noreferrer">
          <PlayIcon />
          Ver en {name}
        </a>
        <span className="ss-muted" style={{ fontSize: 13, textAlign: "center", paddingInline: 16 }}>
          {name} no permite reproducir este video dentro de otras webs.
        </span>
      </div>
    );
  }

  if (!embedId) {
    return (
      <div className="ss-thumb" style={box}>
        <span className="ss-muted" style={{ fontSize: 14, textAlign: "center", paddingInline: 16 }}>
          Stream de demostración: aquí irá el reproductor oficial de {name}.
        </span>
      </div>
    );
  }

  const load = () => setSrc(embedUrl(platform, embedId, live, start));

  if (asking) {
    return (
      <div ref={box_} className="ss-thumb" style={{ ...box, paddingInline: 16 }}>
        <span style={{ fontSize: 14, textAlign: "center", maxWidth: 420, color: "var(--ink)" }}>
          El reproductor de {name} puede poner sus propias cookies. ¿Lo cargamos?
        </span>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "var(--space-2)", justifyContent: "center" }}>
          <button type="button" className="ss-btn ss-btn--primary ss-btn--sm" onClick={load}>
            Cargar esta vez
          </button>
          <button
            type="button"
            className="ss-btn ss-btn--secondary ss-btn--sm"
            onClick={() => {
              saveConsent(true);
              load();
            }}
          >
            Permitir siempre
          </button>
          <a className="ss-btn ss-btn--ghost ss-btn--sm" href={watchUrl(platform, embedId, live)} target="_blank" rel="noopener noreferrer">
            Ver en {name}
          </a>
        </div>
      </div>
    );
  }

  return (
    <div ref={box_} className="ss-thumb" style={box}>
      <button type="button" className="ss-btn ss-btn--primary" onClick={() => (players ? load() : setAsking(true))}>
        <PlayIcon />
        {start && !live ? `Reproducir desde ${formatTimestamp(start)}` : `Reproducir en ${name}`}
      </button>
      <span className="ss-muted" style={{ fontSize: 13, textAlign: "center", paddingInline: 16 }}>
        Se carga el reproductor oficial de {name}.
      </span>
    </div>
  );
}
