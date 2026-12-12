import Link from "next/link";
import { MomentChip, PosterCard, StreamCard } from "@/components/cards";
import { EmptyState } from "@/components/ui";
import { getLiveStreams, getTopMoments, getTopStreams } from "@/lib/catalog";

export default async function HomePage() {
  const [live, top, moments] = await Promise.all([getLiveStreams(), getTopStreams(10), getTopMoments(6)]);

  return (
    <>
      <section className="ss-container" style={{ paddingBlock: "var(--space-7) var(--space-4)", display: "grid", gap: "var(--space-4)" }}>
        <h1 className="ss-display" style={{ maxWidth: "16ch" }}>
          Los directos que hay que ver
        </h1>
        <p className="ss-muted" style={{ margin: 0, fontSize: 18, lineHeight: "28px", maxWidth: "52ch" }}>
          Califica streams, momentos y clips de Twitch, YouTube y Kick. Mira qué está en directo ahora y qué fue lo mejor de la semana.
        </p>
        <div style={{ display: "flex", gap: "var(--space-2)", flexWrap: "wrap" }}>
          <Link href="/en-directo" className="ss-btn ss-btn--live">
            Ver directos
          </Link>
          <Link href="/rankings" className="ss-btn ss-btn--secondary">
            Ver rankings
          </Link>
        </div>
      </section>

      <section className="ss-container ss-section" aria-labelledby="en-directo">
        <div className="ss-section__head">
          <h2 id="en-directo" className="ss-section__title">
            En directo ahora
          </h2>
          <Link href="/en-directo" className="ss-section__link">
            Ver todos
          </Link>
        </div>
        {live.length ? (
          <div className="ss-grid">
            {live.slice(0, 3).map((s, i) => (
              <StreamCard key={s.id} stream={s} index={i} />
            ))}
          </div>
        ) : (
          <EmptyState scene="dormida" title="Nadie está en directo ahora" text="Sigue a tus creadores y te avisamos cuando empiecen." />
        )}
      </section>

      <section className="ss-container ss-section" aria-labelledby="mejores">
        <div className="ss-section__head">
          <h2 id="mejores" className="ss-section__title">
            Lo mejor de la semana
          </h2>
          <Link href="/rankings" className="ss-section__link">
            Rankings
          </Link>
        </div>
        <div className="ss-row">
          {top.map((s, i) => (
            <PosterCard key={s.id} stream={s} rank={i + 1} />
          ))}
        </div>
      </section>

      <section className="ss-container ss-section" aria-labelledby="momentos">
        <div className="ss-section__head">
          <h2 id="momentos" className="ss-section__title">
            Momentos destacados
          </h2>
        </div>
        <div style={{ display: "flex", gap: "var(--space-2)", flexWrap: "wrap" }}>
          {moments.map((m) => (
            <MomentChip key={`${m.stream.id}-${m.id}`} moment={m} streamId={m.stream.id} />
          ))}
        </div>
      </section>
    </>
  );
}
