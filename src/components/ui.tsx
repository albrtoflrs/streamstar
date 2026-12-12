import type { CSSProperties } from "react";
import { platformLabel, type Platform } from "@/lib/platforms";
import { formatCount, formatRating } from "@/lib/format";
import { emptyScenes, type EmptyScene } from "./empty-scenes";

type Vars = CSSProperties & Record<`--${string}`, string | number>;

/** Estrellas de solo lectura, de 0 a 5 en medias. */
export function Stars({ value, size = "md", label }: { value: number; size?: "sm" | "md" | "lg"; label?: string }) {
  const cls = size === "md" ? "ss-stars" : `ss-stars ss-stars--${size}`;
  return (
    <span
      className={cls}
      style={{ "--val": value } as Vars}
      role="img"
      aria-label={label ?? `${formatRating(value)} de 5 estrellas`}
    />
  );
}

export function PlatformBadge({ platform }: { platform: Platform }) {
  return <span className={`ss-platform ss-platform--${platform}`}>{platformLabel[platform]}</span>;
}

export function LiveBadge({ viewers }: { viewers?: number }) {
  return (
    <span className="ss-live">
      En directo
      {viewers !== undefined && <span className="ss-live__viewers">· {formatCount(viewers)}</span>}
    </span>
  );
}

export function Avatar({
  initials,
  size = 40,
  ring,
}: {
  initials: string;
  size?: number;
  ring?: "brand" | "live";
}) {
  const cls = ["ss-avatar", ring === "brand" && "ss-avatar--ring", ring === "live" && "ss-avatar--live"]
    .filter(Boolean)
    .join(" ");
  return (
    <span className={cls} style={{ "--s": `${size}px` } as Vars} aria-hidden="true">
      {initials}
    </span>
  );
}

/** Miniatura de marcador: sin imágenes externas hasta tener las miniaturas reales de cada plataforma. */
export function Thumb({
  initials,
  poster,
  children,
}: {
  initials: string;
  poster?: boolean;
  children?: React.ReactNode;
}) {
  return (
    <div className={poster ? "ss-thumb ss-thumb--poster" : "ss-thumb"}>
      <span
        aria-hidden="true"
        style={{ font: "800 44px/1 var(--font-display)", color: "var(--line-strong)", letterSpacing: "0.02em" }}
      >
        {initials}
      </span>
      {children}
    </div>
  );
}

/** Nota media grande con histograma de votos (10 barras, de 0,5 a 5). */
export function Score({ rating, votes, histogram, minVotes }: { rating: number; votes: number; histogram: number[]; minVotes: number }) {
  if (votes < minVotes) {
    return (
      <div className="ss-score">
        <div className="ss-score__num">
          –<small>/5</small>
        </div>
        <div className="ss-score__meta">
          <span>Pocas calificaciones</span>
          <span>La nota aparece con {minVotes} votos</span>
        </div>
      </div>
    );
  }
  const max = Math.max(...histogram, 1);
  return (
    <div className="ss-score">
      <div className="ss-score__num">
        {formatRating(rating)}
        <small>/5</small>
      </div>
      <div className="ss-score__meta">
        <Stars value={rating} size="sm" />
        <span>{formatCount(votes)} calificaciones</span>
      </div>
      <div className="ss-hist" role="img" aria-label="Reparto de calificaciones de 0,5 a 5 estrellas">
        {histogram.map((n, i) => (
          <span key={i}>
            <i style={{ "--h": `${Math.round((n / max) * 100)}%` } as Vars} />
          </span>
        ))}
      </div>
      <div className="ss-hist-axis" aria-hidden="true">
        <span>0,5</span>
        <span>5</span>
      </div>
    </div>
  );
}

/** Curva del termómetro en vivo: una media cada 15 minutos, escala de 1 a 5. */
export function Thermometer({ points, live }: { points: number[]; live: boolean }) {
  if (points.length < 2) return null;
  const w = 320;
  const h = 72;
  const x = (i: number) => (i / (points.length - 1)) * (w - 8) + 4;
  const y = (v: number) => h - 6 - ((v - 1) / 4) * (h - 12);
  const d = points.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join(" ");
  const last = points.at(-1) ?? 0;
  const peak = points.indexOf(Math.max(...points));
  return (
    <figure style={{ margin: 0, display: "grid", gap: "var(--space-2)" }}>
      <figcaption style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: 8, fontSize: 14, lineHeight: "20px" }}>
        <b>{live ? "Termómetro en vivo" : "Termómetro de la emisión"}</b>
        <span className="ss-muted ss-num">
          {live ? `Ahora ${formatRating(last)}` : `Pico ${formatRating(points[peak])}`} · escala 1 a 5
        </span>
      </figcaption>
      <svg
        viewBox={`0 0 ${w} ${h}`}
        width="100%"
        role="img"
        aria-label={`Evolución del termómetro: empieza en ${formatRating(points[0])} y ${live ? "ahora está" : "termina"} en ${formatRating(last)}`}
        style={{ display: "block", background: "var(--bg-200)", borderRadius: "var(--radius-md)" }}
      >
        <path d={`M4 ${y(3)}H${w - 4}`} stroke="var(--line)" strokeDasharray="3 4" />
        <path d={d} fill="none" stroke="var(--rating)" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
        <circle cx={x(peak)} cy={y(points[peak])} r="4" fill="var(--cherry-text)" />
        {live && <circle cx={x(points.length - 1)} cy={y(last)} r="4" fill="var(--live)" className="ss-pulse-dot" />}
      </svg>
    </figure>
  );
}

export function EmptyState({
  scene,
  title,
  text,
  children,
}: {
  scene: EmptyScene;
  title: string;
  text: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="ss-empty">
      {/* SVG propio y estático de la identidad visual, sin datos de usuario. */}
      <div className="ss-empty__art" dangerouslySetInnerHTML={{ __html: emptyScenes[scene] }} />
      <h2 className="ss-empty__title">{title}</h2>
      <p className="ss-empty__text">{text}</p>
      {children}
    </div>
  );
}
