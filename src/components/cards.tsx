import Link from "next/link";
import type { Creator, Moment, Review, Stream } from "@/lib/catalog";
import { MIN_VOTES } from "@/lib/rules";
import { formatCount, formatDate, formatDuration, formatRating, formatTimestamp } from "@/lib/format";
import { ClockIcon, HeartIcon } from "./icons";
import { Avatar, LiveBadge, PlatformBadge, Stars, Thumb } from "./ui";

function RatingInline({ stream }: { stream: Stream }) {
  if (stream.live) {
    const now = stream.thermometer.at(-1);
    return now ? (
      <span className="ss-rating-inline" title="Media del termómetro en los últimos 15 minutos">
        {formatRating(now)} <span className="ss-muted" style={{ font: "600 13px/1 var(--font-sans)" }}>en vivo</span>
      </span>
    ) : null;
  }
  if (stream.votes < MIN_VOTES) return <span className="ss-muted">Pocas calificaciones</span>;
  return (
    <span className="ss-rating-inline">
      <Stars value={stream.rating} size="sm" />
      {formatRating(stream.rating)}
    </span>
  );
}

export function StreamCard({ stream, index = 0 }: { stream: Stream; index?: number }) {
  return (
    <Link
      href={`/stream/${stream.id}`}
      className="ss-card ss-stream ss-rise"
      style={{ ["--i" as string]: index, maxWidth: "none" }}
    >
      <Thumb initials={stream.creatorInitials}>
        <span className="ss-thumb__tl">{stream.live ? <LiveBadge viewers={stream.viewers} /> : <PlatformBadge platform={stream.platform} />}</span>
        {!stream.live && <span className="ss-thumb__br">{formatDuration(stream.durationMin)}</span>}
      </Thumb>
      <div className="ss-stream__body">
        <h3 className="ss-stream__title">{stream.title}</h3>
        <div className="ss-stream__row">
          <b>{stream.creatorName}</b>
          <span aria-hidden="true">·</span>
          <span>{stream.category}</span>
          {stream.live && (
            <>
              <span aria-hidden="true">·</span>
              <PlatformBadge platform={stream.platform} />
            </>
          )}
        </div>
        <div className="ss-stream__row">
          <RatingInline stream={stream} />
          {!stream.live && stream.votes >= MIN_VOTES && <span>{formatCount(stream.votes)} votos</span>}
        </div>
      </div>
    </Link>
  );
}

export function PosterCard({ stream, rank }: { stream: Stream; rank?: number }) {
  return (
    <Link href={`/stream/${stream.id}`} className="ss-poster">
      <Thumb initials={stream.creatorInitials} poster>
        {rank !== undefined && <span className="ss-poster__rank">{rank}</span>}
      </Thumb>
      <p className="ss-poster__title">{stream.title}</p>
      {stream.votes >= MIN_VOTES ? (
        <span className="ss-rating-inline" style={{ fontSize: 15 }}>
          <Stars value={stream.rating} size="sm" />
          {formatRating(stream.rating)}
        </span>
      ) : (
        <span className="ss-muted" style={{ fontSize: 13 }}>
          Sin nota todavía
        </span>
      )}
      <span className="ss-muted" style={{ fontSize: 13 }}>
        {stream.creatorName}
      </span>
    </Link>
  );
}

export function CreatorCard({ creator, rating, live }: { creator: Creator; rating?: number; live?: boolean }) {
  return (
    <Link href={`/creador/${creator.slug}`} className="ss-card" style={{ padding: "var(--space-4)", display: "flex", gap: "var(--space-4)", alignItems: "center" }}>
      <Avatar initials={creator.initials} size={56} ring={live ? "live" : "brand"} />
      <div style={{ display: "grid", gap: 4, minWidth: 0 }}>
        <strong style={{ font: "800 18px/24px var(--font-display)" }}>{creator.name}</strong>
        <span className="ss-muted" style={{ fontSize: 14 }}>
          {creator.channels.map((c) => c.platform[0].toUpperCase() + c.platform.slice(1)).join(" · ")} · {formatCount(creator.followers)} seguidores
        </span>
        {rating !== undefined && (
          <span className="ss-rating-inline" style={{ fontSize: 15 }}>
            <Stars value={rating} size="sm" />
            {formatRating(rating)}
          </span>
        )}
      </div>
    </Link>
  );
}

export function MomentChip({ moment, streamId }: { moment: Moment; streamId: string }) {
  return (
    <Link href={`/stream/${streamId}?t=${moment.start}`} className="ss-moment">
      <ClockIcon />
      <span className="ss-num">{formatTimestamp(moment.start)}</span>
      <span>{moment.title}</span>
    </Link>
  );
}

export function ReviewCard({ review, actions }: { review: Review; actions?: React.ReactNode }) {
  return (
    <article className="ss-card ss-review" style={{ maxWidth: "none" }}>
      <header className="ss-review__head">
        <Avatar initials={review.authorInitials} size={40} />
        <div className="ss-review__who">
          {review.authorUsername ? (
            <Link href={`/usuario/?u=${review.authorUsername}`} className="ss-author-link">
              <b>{review.author}</b>
            </Link>
          ) : (
            <b>{review.author}</b>
          )}
          <span>{formatDate(review.createdAt)}</span>
        </div>
        {review.rating > 0 && (
          <span style={{ marginLeft: "auto" }}>
            <Stars value={review.rating} size="sm" />
          </span>
        )}
      </header>
      {review.spoiler ? (
        <details>
          <summary style={{ cursor: "pointer", fontWeight: 700 }}>Contiene spoilers · tocar para leer</summary>
          <p className="ss-review__text" style={{ marginTop: "var(--space-2)" }}>
            {review.text}
          </p>
        </details>
      ) : (
        <p className="ss-review__text">{review.text}</p>
      )}
      {actions ?? (
        <footer className="ss-review__foot">
          <HeartIcon width={16} height={16} />
          <span className="ss-num">{formatCount(review.likes)} me gusta</span>
        </footer>
      )}
    </article>
  );
}
