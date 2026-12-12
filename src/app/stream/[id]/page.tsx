import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MomentChip, ReviewCard } from "@/components/cards";
import { Player } from "@/components/player";
import { RateInput } from "@/components/rate-input";
import { EmptyState, LiveBadge, PlatformBadge, Score, Thermometer } from "@/components/ui";
import { creatorOf, getAllStreamIds, getReviews, getStream, MIN_VOTES } from "@/lib/catalog";
import { formatDate, formatDuration } from "@/lib/format";

export async function generateStaticParams() {
  const ids = await getAllStreamIds();
  return ids.map((id) => ({ id }));
}

export async function generateMetadata({ params }: PageProps<"/stream/[id]">): Promise<Metadata> {
  const { id } = await params;
  const stream = await getStream(id);
  if (!stream) return { title: "Stream no encontrado" };
  const creator = creatorOf(stream);
  return { title: `${stream.title} · ${creator?.name ?? ""}`, description: `Califica y reseña “${stream.title}” de ${creator?.name ?? "este creador"}.` };
}

export default async function StreamPage({ params }: PageProps<"/stream/[id]">) {
  const { id } = await params;
  const stream = await getStream(id);
  if (!stream) notFound();

  const creator = creatorOf(stream);
  const reviews = await getReviews(stream.id);

  return (
    <div className="ss-container" style={{ display: "grid", gap: "var(--space-6)", paddingBlock: "var(--space-5) var(--space-7)" }}>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div style={{ display: "grid", gap: "var(--space-4)", alignContent: "start" }}>
          <Player platform={stream.platform} embedId={stream.embedId} live={stream.live} title={stream.title} />
          <div style={{ display: "flex", gap: "var(--space-2)", flexWrap: "wrap", alignItems: "center" }}>
            {stream.live ? <LiveBadge viewers={stream.viewers} /> : null}
            <PlatformBadge platform={stream.platform} />
            <span className="ss-muted" style={{ fontSize: 14 }}>
              {stream.category} · {formatDate(stream.startedAt)}
              {!stream.live && ` · ${formatDuration(stream.durationMin)}`}
            </span>
          </div>
          <h1 className="ss-h1" style={{ fontSize: 30, lineHeight: "36px" }}>
            {stream.title}
          </h1>
          {creator && (
            <Link href={`/creador/${creator.slug}`} style={{ fontWeight: 700, textDecoration: "none" }}>
              {creator.name}
            </Link>
          )}
        </div>

        <aside className="ss-card" style={{ padding: "var(--space-5)", display: "grid", gap: "var(--space-5)", alignContent: "start", alignSelf: "start" }}>
          {stream.live ? (
            <>
              <Thermometer points={stream.thermometer} live />
              <RateInput mode="live" />
            </>
          ) : (
            <>
              <Score rating={stream.rating} votes={stream.votes} histogram={stream.histogram} minVotes={MIN_VOTES} />
              <RateInput mode="final" />
              <Thermometer points={stream.thermometer} live={false} />
            </>
          )}
        </aside>
      </div>

      <section className="ss-section" style={{ paddingBlock: 0 }} aria-labelledby="momentos">
        <h2 id="momentos" className="ss-section__title">
          Momentos
        </h2>
        {stream.moments.length ? (
          <div style={{ display: "flex", gap: "var(--space-2)", flexWrap: "wrap" }}>
            {stream.moments.map((m) => (
              <MomentChip key={m.id} moment={m} streamId={stream.id} />
            ))}
          </div>
        ) : (
          <p className="ss-muted" style={{ margin: 0 }}>
            Todavía no hay momentos marcados en este stream.
          </p>
        )}
      </section>

      <section className="ss-section" style={{ paddingBlock: 0 }} aria-labelledby="resenas">
        <h2 id="resenas" className="ss-section__title">
          Reseñas
        </h2>
        {reviews.length ? (
          <div style={{ display: "grid", gap: "var(--space-4)", maxWidth: 720 }}>
            {reviews.map((r) => (
              <ReviewCard key={r.id} review={r} />
            ))}
          </div>
        ) : (
          <EmptyState scene="esperando" title="Sé la primera reseña" text="Cuenta qué te pareció este stream. Puedes marcarla con aviso de spoiler.">
            <Link href="/entrar" className="ss-btn ss-btn--primary">
              Escribir reseña
            </Link>
          </EmptyState>
        )}
      </section>
    </div>
  );
}
