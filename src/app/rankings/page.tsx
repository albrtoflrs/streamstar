import type { Metadata } from "next";
import { CreatorCard, PosterCard } from "@/components/cards";
import { getTopCreators, getTopStreams, MIN_VOTES } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Rankings",
  description: "Los streams y creadores mejor calificados por la comunidad de StreamStar.",
};

export default async function RankingsPage() {
  const [streams, creators] = await Promise.all([getTopStreams(20), getTopCreators()]);
  return (
    <div className="ss-container">
      <section className="ss-section" aria-labelledby="top-streams">
        <h1 className="ss-h1">Rankings</h1>
        <p className="ss-muted" style={{ margin: 0 }}>
          Solo entran streams terminados con al menos {MIN_VOTES} calificaciones.
        </p>
        <h2 id="top-streams" className="ss-section__title" style={{ marginTop: "var(--space-4)" }}>
          Top streams
        </h2>
        <div className="ss-row">
          {streams.map((s, i) => (
            <PosterCard key={s.id} stream={s} rank={i + 1} />
          ))}
        </div>
      </section>
      <section className="ss-section" aria-labelledby="top-creadores">
        <h2 id="top-creadores" className="ss-section__title">
          Top creadores
        </h2>
        <ol style={{ listStyle: "none", margin: 0, padding: 0 }} className="ss-grid">
          {creators.map((c) => (
            <li key={c.slug}>
              <CreatorCard creator={c} rating={c.rating} />
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
