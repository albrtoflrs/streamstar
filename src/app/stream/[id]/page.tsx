import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { StreamDetail } from "@/components/stream-detail";
import { absoluteUrl, ogImage } from "@/lib/site";
import { getAllStreamIds, getCreatorOf, getDemoReviews, getStream } from "@/lib/catalog";

export async function generateStaticParams() {
  const ids = await getAllStreamIds();
  return ids.map((id) => ({ id }));
}

export async function generateMetadata({ params }: PageProps<"/stream/[id]">): Promise<Metadata> {
  const { id } = await params;
  const stream = await getStream(id);
  if (!stream) return { title: "Stream no encontrado" };
  const creator = await getCreatorOf(stream);
  const title = `${stream.title} · ${creator?.name ?? ""}`;
  const description = `Califica y reseña “${stream.title}” de ${creator?.name ?? "este creador"}.`;
  return { title, description, openGraph: { title, description, type: "video.other", images: [ogImage] }, alternates: { canonical: absoluteUrl(`/stream/${stream.id}/`) } };
}

export default async function StreamPage({ params }: PageProps<"/stream/[id]">) {
  const { id } = await params;
  const stream = await getStream(id);
  if (!stream) notFound();

  const creator = await getCreatorOf(stream);
  const reviews = await getDemoReviews(stream.id);

  return <StreamDetail stream={stream} creator={creator ? { slug: creator.slug, name: creator.name } : null} reviews={reviews} />;
}
