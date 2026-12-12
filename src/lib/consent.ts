"use client";

import { useEffect, useState } from "react";
import { COOKIE_POLICY_VERSION } from "./legal";

/**
 * Preferencias de cookies guardadas en este navegador (localStorage).
 * Solo hay una categoría opcional: los reproductores de Twitch, YouTube y Kick.
 * StreamStar no usa analítica ni publicidad.
 */
export type Consent = { v: number; date: string; players: boolean };

const KEY = "ss-consent";
const MAX_AGE_MS = 365 * 24 * 60 * 60 * 1000;
const EVENT = "ss-consent-change";
const OPEN_EVENT = "ss-consent-open";

export function readConsent(): Consent | null {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return null;
    const value = JSON.parse(raw) as Partial<Consent>;
    if (value.v !== COOKIE_POLICY_VERSION || typeof value.players !== "boolean" || typeof value.date !== "string") return null;
    if (Date.now() - Date.parse(value.date) > MAX_AGE_MS) return null;
    return { v: value.v, date: value.date, players: value.players };
  } catch {
    return null;
  }
}

export function saveConsent(players: boolean) {
  const value: Consent = { v: COOKIE_POLICY_VERSION, date: new Date().toISOString(), players };
  try {
    window.localStorage.setItem(KEY, JSON.stringify(value));
  } catch {
    // Navegación privada sin almacenamiento: la elección vale solo para esta visita.
  }
  window.dispatchEvent(new CustomEvent<Consent>(EVENT, { detail: value }));
}

/** Abre el panel de preferencias (lo usa el enlace "Configurar cookies" del pie). */
export function openConsentSettings() {
  window.dispatchEvent(new Event(OPEN_EVENT));
}

export function onConsentOpen(handler: () => void): () => void {
  window.addEventListener(OPEN_EVENT, handler);
  return () => window.removeEventListener(OPEN_EVENT, handler);
}

/** undefined = todavía leyendo; null = sin elección guardada. */
export function useConsent(): Consent | null | undefined {
  const [consent, setConsent] = useState<Consent | null | undefined>(undefined);
  useEffect(() => {
    const update = (event?: Event) => setConsent(event instanceof CustomEvent ? (event.detail as Consent) : readConsent());
    queueMicrotask(update);
    window.addEventListener(EVENT, update);
    return () => window.removeEventListener(EVENT, update);
  }, []);
  return consent;
}
