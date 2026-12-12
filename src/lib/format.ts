const number = new Intl.NumberFormat("es", { maximumFractionDigits: 1 });
const compact = new Intl.NumberFormat("es", { notation: "compact", maximumFractionDigits: 1 });
const date = new Intl.DateTimeFormat("es", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

/** Nota con un decimal y coma decimal: 4,6 */
export function formatRating(value: number): string {
  return value.toFixed(1).replace(".", ",");
}

export function formatCount(value: number): string {
  return value >= 10000 ? compact.format(value) : number.format(value);
}

export function formatDate(iso: string): string {
  return date.format(new Date(iso));
}

/** 312 → "5 h 12 min" */
export function formatDuration(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (!h) return `${m} min`;
  return m ? `${h} h ${m} min` : `${h} h`;
}

/** 4920 → "1:22:00" */
export function formatTimestamp(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  const mm = String(m).padStart(h ? 2 : 1, "0");
  const ss = String(s).padStart(2, "0");
  return h ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
}
