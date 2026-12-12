"use client";

import { useState } from "react";
import { platformLabel, type Platform } from "@/lib/platforms";
import { PlayIcon } from "./icons";

/**
 * Reproductor con "fachada": no carga nada de la plataforma hasta que se toca
 * Reproducir. Así no se instalan cookies de terceros sin una acción del usuario
 * y la página carga más rápido.
 */
function embedUrl(platform: Platform, embedId: string, live: boolean): string {
  const host = window.location.hostname;
  switch (platform) {
    case "twitch":
      return live
        ? `https://player.twitch.tv/?channel=${encodeURIComponent(embedId)}&parent=${host}`
        : `https://player.twitch.tv/?video=${encodeURIComponent(embedId)}&parent=${host}`;
    case "youtube":
      return `https://www.youtube-nocookie.com/embed/${encodeURIComponent(embedId)}`;
    case "kick":
      return `https://player.kick.com/${encodeURIComponent(embedId)}`;
  }
}

export function Player({ platform, embedId, live, title }: { platform: Platform; embedId?: string; live: boolean; title: string }) {
  const [src, setSrc] = useState<string | null>(null);

  if (src) {
    return (
      <div className="ss-thumb" style={{ borderRadius: "var(--radius-lg)" }}>
        <iframe
          src={src}
          title={`${title} en ${platformLabel[platform]}`}
          allow="autoplay; fullscreen; picture-in-picture"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
          style={{ position: "absolute", inset: 0, width: "100%", height: "100%", border: 0 }}
        />
      </div>
    );
  }

  return (
    <div className="ss-thumb" style={{ borderRadius: "var(--radius-lg)", alignContent: "center", gap: "var(--space-3)" }}>
      {embedId ? (
        <>
          <button type="button" className="ss-btn ss-btn--primary" onClick={() => setSrc(embedUrl(platform, embedId, live))}>
            <PlayIcon />
            Reproducir en {platformLabel[platform]}
          </button>
          <span className="ss-muted" style={{ fontSize: 13, textAlign: "center", paddingInline: 16 }}>
            Al reproducir se carga el reproductor oficial de {platformLabel[platform]}, que puede usar sus propias cookies.
          </span>
        </>
      ) : (
        <span className="ss-muted" style={{ fontSize: 14, textAlign: "center", paddingInline: 16 }}>
          Stream de demostración: aquí irá el reproductor oficial de {platformLabel[platform]}.
        </span>
      )}
    </div>
  );
}
