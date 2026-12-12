"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { onConsentOpen, openConsentSettings, saveConsent, useConsent } from "@/lib/consent";

/**
 * Aviso de cookies.
 * Primera capa: Aceptar todas, Rechazar todas y Configurar, con el mismo peso visual.
 * Segunda capa: casillas por categoría, sin marcar de antemano.
 * No bloquea la navegación; cerrar con la ✕ equivale a rechazar.
 */
export function CookieBanner() {
  const consent = useConsent();
  const [mode, setMode] = useState<"hidden" | "banner" | "settings">("hidden");
  const [players, setPlayers] = useState(false);
  const firstButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (consent === null) queueMicrotask(() => setMode((m) => (m === "hidden" ? "banner" : m)));
  }, [consent]);

  useEffect(
    () =>
      onConsentOpen(() => {
        setPlayers(consent?.players ?? false);
        setMode("settings");
      }),
    [consent],
  );

  useEffect(() => {
    if (mode !== "hidden") firstButton.current?.focus();
  }, [mode]);

  useEffect(() => {
    if (mode !== "settings") return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMode(consent ? "hidden" : "banner");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mode, consent]);

  if (mode === "hidden") return null;

  const choose = (value: boolean) => {
    saveConsent(value);
    setMode("hidden");
  };

  return (
    <div role="dialog" aria-modal="false" aria-labelledby="ss-cookies-title" className="ss-cookies">
      <button type="button" className="ss-cookies__close" aria-label="Cerrar y rechazar las cookies opcionales" onClick={() => choose(false)}>
        ✕
      </button>
      <h2 id="ss-cookies-title" className="ss-cookies__title">
        {mode === "banner" ? "Cookies en StreamStar" : "Configurar cookies"}
      </h2>

      {mode === "banner" ? (
        <p className="ss-cookies__text">
          Usamos solo las cookies necesarias para mantener tu sesión. Los reproductores de Twitch, YouTube y Kick ponen sus propias
          cookies cuando los cargas, y para eso te pedimos permiso. No usamos analítica ni publicidad.{" "}
          <Link href="/cookies">Política de cookies</Link>
        </p>
      ) : (
        <div className="ss-cookies__groups">
          <label className="ss-cookies__group">
            <input type="checkbox" checked disabled />
            <span>
              <strong>Necesarias</strong> · siempre activas
              <br />
              <span className="ss-muted">Mantienen tu sesión iniciada y recuerdan esta elección.</span>
            </span>
          </label>
          <label className="ss-cookies__group">
            <input type="checkbox" checked={players} onChange={(e) => setPlayers(e.target.checked)} />
            <span>
              <strong>Reproductores externos</strong>
              <br />
              <span className="ss-muted">
                Twitch, YouTube y Kick pueden poner cookies al reproducir un video. Si no las aceptas, te preguntaremos cada vez.
              </span>
            </span>
          </label>
          <Link href="/cookies" className="ss-cookies__link">
            Ver la política de cookies
          </Link>
        </div>
      )}

      <div className="ss-cookies__actions">
        {mode === "banner" ? (
          <>
            <button ref={firstButton} type="button" className="ss-btn ss-btn--secondary ss-btn--sm" onClick={() => choose(true)}>
              Aceptar todas
            </button>
            <button type="button" className="ss-btn ss-btn--secondary ss-btn--sm" onClick={() => choose(false)}>
              Rechazar todas
            </button>
            <button type="button" className="ss-btn ss-btn--secondary ss-btn--sm" onClick={() => setMode("settings")}>
              Configurar
            </button>
          </>
        ) : (
          <>
            <button ref={firstButton} type="button" className="ss-btn ss-btn--primary ss-btn--sm" onClick={() => choose(players)}>
              Guardar mi elección
            </button>
            <button type="button" className="ss-btn ss-btn--secondary ss-btn--sm" onClick={() => choose(true)}>
              Aceptar todas
            </button>
            <button type="button" className="ss-btn ss-btn--secondary ss-btn--sm" onClick={() => choose(false)}>
              Rechazar todas
            </button>
          </>
        )}
      </div>
    </div>
  );
}

/** Botón del pie para reabrir las preferencias en cualquier momento. */
export function CookieSettingsButton() {
  return (
    <button type="button" className="ss-linkbtn" onClick={openConsentSettings}>
      Configurar cookies
    </button>
  );
}
