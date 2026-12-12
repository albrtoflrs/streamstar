import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { StreamCard } from "@/components/cards";
import { absoluteUrl, ogImage } from "@/lib/site";
import { FollowCreatorButton } from "@/components/follow-button";
import { Avatar, EmptyState, PlatformBadge, Stars } from "@/components/ui";
import { getCreator, getCreators, getStreamsByCreator, getTopCreators } from "@/lib/catalog";
import { formatCount, formatRating } from "@/lib/format";

export async function generateStaticParams() {
  const creators = await getCreators();
  return creators.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: PageProps<"/creador/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const creator = await getCreator(slug);
  if (!creator) return { title: "Creador no encontrado" };
  const description = `${creator.bio} Califica y reseña los streams de ${creator.name} en StreamStar.`.trim();
  return { title: creator.name, description, openGraph: { title: creator.name, description, type: "profile", images: [ogImage] }, alternates: { canonical: absoluteUrl(`/creador/${creator.slug}/`) } };
}

export default async function CreatorPage({ params }: PageProps<"/creador/[slug]">) {
  const { slug } = await params;
  const creator = await getCreator(slug);
  if (!creator) notFound();

  const [streams, ranked] = await Promise.all([getStreamsByCreator(slug), getTopCreators()]);
  const stats = ranked.find((c) => c.slug === slug);
  const isLive = streams.some((s) => s.live);

  return (
    <div className="ss-container">
      <section className="ss-section" style={{ gridTemplateColumns: "auto 1fr", alignItems: "center", columnGap: "var(--space-5)" }}>
        <Avatar initials={creator.initials} size={96} ring={isLive ? "live" : "brand"} />
        <div style={{ display: "grid", gap: "var(--space-2)" }}>
          <h1 className="ss-display" style={{ fontSize: 44, lineHeight: "48px" }}>
            {creator.name}
          </h1>
          <div style={{ display: "flex", gap: "var(--space-2)", flexWrap: "wrap" }}>
            {creator.channels.map((c) => (
              <PlatformBadge key={c.platform} platform={c.platform} />
            ))}
          </div>
        </div>
        <p style={{ gridColumn: "1 / -1", margin: 0, maxWidth: "60ch" }}>{creator.bio}</p>
        <div style={{ gridColumn: "1 / -1" }}>
          <FollowCreatorButton creatorUuid={creator.uuid} />
        </div>
        <dl
          style={{
            gridColumn: "1 / -1",
            display: "grid",
            gridTemplateColumns: "repeat(3, minmax(0, 160px))",
            gap: "var(--space-4)",
            margin: 0,
            paddingTop: "var(--space-4)",
            borderTop: "1px solid var(--line)",
          }}
        >
          <div>
            <dt className="ss-muted" style={{ fontSize: 12, fontWeight: 700, textTransform: "uppercase" }}>
              Nota media
            </dt>
            <dd style={{ margin: 0, font: "800 28px/32px var(--font-display)", display: "flex", alignItems: "center", gap: 8 }}>
              {stats ? (
                <>
                  {formatRating(stats.rating)} <Stars value={stats.rating} size="sm" />
                </>
              ) : (
                "–"
              )}
            </dd>
          </div>
          <div>
            <dt className="ss-muted" style={{ fontSize: 12, fontWeight: 700, textTransform: "uppercase" }}>
              Streams
            </dt>
            <dd className="ss-num" style={{ margin: 0, font: "800 28px/32px var(--font-display)" }}>
              {streams.length}
            </dd>
          </div>
          <div>
            <dt className="ss-muted" style={{ fontSize: 12, fontWeight: 700, textTransform: "uppercase" }}>
              Seguidores
            </dt>
            <dd className="ss-num" style={{ margin: 0, font: "800 28px/32px var(--font-display)" }}>
              {formatCount(creator.followers)}
            </dd>
          </div>
        </dl>
      </section>

      <section className="ss-section" aria-labelledby="streams">
        <h2 id="streams" className="ss-section__title">
          Streams
        </h2>
        {streams.length ? (
          <div className="ss-grid">
            {streams.map((s, i) => (
              <StreamCard key={s.id} stream={s} index={i} />
            ))}
          </div>
        ) : (
          <EmptyState scene="esperando" title="Aún no hay streams" text="Pega el enlace de un stream de este creador para que la comunidad pueda calificarlo." />
        )}
      </section>
    </div>
  );
}
