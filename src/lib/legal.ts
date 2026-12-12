/**
 * Datos del responsable de StreamStar para los textos legales.
 * Sustituye cada {{MARCADOR}} por el dato real; aparecen igual en todas las páginas legales.
 * Estos textos son una base profesional: revísalos con un abogado de tu país antes de abrir la web al público.
 */
export const legal = {
  ownerName: "{{TITULAR_NOMBRE}}",
  ownerId: "{{TITULAR_DOCUMENTO}}",
  ownerAddress: "{{TITULAR_DOMICILIO}}",
  ownerCountry: "{{TITULAR_PAIS}}",
  contactEmail: "{{TITULAR_EMAIL}}",
  siteUrl: "https://albrtoflrs.github.io/streamstar/",
  updated: "12 de diciembre de 2026",
  version: "1.0",
  minAge: 14,
} as const;

/** Sube este número cuando cambie la política de cookies: se vuelve a preguntar a todo el mundo. */
export const COOKIE_POLICY_VERSION = 1;
