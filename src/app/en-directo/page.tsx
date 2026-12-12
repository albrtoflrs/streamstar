import Link from "next/link";
import type { Metadata } from "next";
import { StreamCard } from "@/components/cards";
import { EmptyState } from "@/components/ui";
import { getLiveStreams } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "En directo",
  description: "Los streams en directo ahora en Twitch, YouTube y Kick, con su termómetro en vivo.",
};

export default async function LivePage() {
  const live = await getLiveStreams();
  return (
    <div className="ss-container ss-section">
      <h1 className="ss-h1">En directo</h1>
      <p className="ss-muted" style={{ margin: 0 }}>
        La nota de cada directo es su termómetro: la media de los votos de los últimos 15 minutos. La nota oficial se abre cuando termina.
      </p>
      <p style={{ margin: 0 }}>
        ¿Falta alguien? <Link href="/anadir">Añade su directo</Link> pegando el enlace del canal.
      </p>
      {live.length ? (
        <div className="ss-grid">
          {live.map((s, i) => (
            <StreamCard key={s.id} stream={s} index={i} />
          ))}
        </div>
      ) : (
        <EmptyState scene="dormida" title="Nadie está en directo ahora" text="Vuelve en un rato o mira lo mejor de la semana." />
      )}
    </div>
  );
}
