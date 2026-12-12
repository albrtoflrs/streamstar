import Link from "next/link";
import type { Review, Stream } from "@/lib/catalog";
import { MIN_VOTES } from "@/lib/rules";
import { formatDate, formatDuration } from "@/lib/format";
import { EndLiveButton } from "./end-live-button";
import { MomentsSection } from "./moments";
import { Player } from "./player";
import { ReportButton } from "./report-button";
import { LiveScore, LiveThermometer, Reviews } from "./stream-interactive";
import { LiveBadge, PlatformBadge } from "./ui";

/**
 * Ficha de un stream. La usan la página estática (/stream/[id]) y la dinámica
 * (/ver/?s=), que muestra los streams recién añadidos antes de la siguiente compilación.
 */
export function StreamDetail({
  stream,
  creator,
  reviews,
  creatorLinked = true,
}: {
  stream: Stream;
  creator: { slug: string; name: string } | null;
  reviews: Review[];
  creatorLinked?: boolean;
}) {
  return (
    <div className="ss-container" style={{ display: "grid", gap: "var(--space-6)", paddingBlock: "var(--space-5) var(--space-7)" }}>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div style={{ display: "grid", gap: "var(--space-4)", alignContent: "start" }}>
          <Player platform={stream.platform} embedId={stream.embedId} live={stream.live} title={stream.title} sourceUrl={stream.sourceUrl} />
          <div style={{ display: "flex", gap: "var(--space-2)", flexWrap: "wrap", alignItems: "center" }}>
            {stream.live ? <LiveBadge viewers={stream.viewers} /> : null}
            <PlatformBadge platform={stream.platform} />
            <span className="ss-muted" style={{ fontSize: 14 }}>
              {[stream.category, formatDate(stream.startedAt), !stream.live && stream.durationMin > 0 ? formatDuration(stream.durationMin) : ""]
                .filter(Boolean)
                .join(" · ")}
            </span>
          </div>
          <h1 className="ss-h1" style={{ fontSize: 30, lineHeight: "36px", overflowWrap: "anywhere" }}>
            {stream.title}
          </h1>
          {creator &&
            (creatorLinked ? (
              <Link href={`/creador/${creator.slug}`} style={{ fontWeight: 700, textDecoration: "none" }}>
                {creator.name}
              </Link>
            ) : (
              <strong>{creator.name}</strong>
            ))}
          {stream.addedBy && stream.uuid && (
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center" }}>
              <span className="ss-muted" style={{ fontSize: 13 }}>
                Añadido por la comunidad.
              </span>
              <ReportButton type="stream" targetId={stream.uuid} />
            </div>
          )}
        </div>

        <aside className="ss-card" style={{ padding: "var(--space-5)", display: "grid", gap: "var(--space-5)", alignContent: "start", alignSelf: "start" }}>
          {stream.live ? (
            <>
              <LiveThermometer streamUuid={stream.uuid} startedAt={stream.startedAt} initial={stream.thermometer} live />
              {stream.addedBy && <EndLiveButton slug={stream.id} addedBy={stream.addedBy} />}
            </>
          ) : (
            <>
              <LiveScore
                streamUuid={stream.uuid}
                initial={{ rating: stream.rating, votes: stream.votes, histogram: stream.histogram.length ? stream.histogram : Array(10).fill(0) }}
                minVotes={MIN_VOTES}
              />
              <LiveThermometer streamUuid={stream.uuid} startedAt={stream.startedAt} initial={stream.thermometer} live={false} />
            </>
          )}
        </aside>
      </div>

      <section className="ss-section" style={{ paddingBlock: 0 }} aria-labelledby="momentos">
        <h2 id="momentos" className="ss-section__title">
          Momentos
        </h2>
        <MomentsSection streamUuid={stream.uuid} initial={stream.moments} canSeek={Boolean(stream.embedId) && !stream.live} />
      </section>

      <section className="ss-section" style={{ paddingBlock: 0 }} aria-labelledby="resenas">
        <h2 id="resenas" className="ss-section__title">
          Reseñas
        </h2>
        <Reviews streamUuid={stream.uuid} initial={reviews} />
      </section>
    </div>
  );
}
