import type { Stream } from "../catalog";
import type { Platform } from "../platforms";

/** Filas de Supabase y su conversión al modelo de la web. Lo usan la compilación y el navegador. */
export type CreatorRow = { id: string; slug: string; name: string; bio: string | null; language: string };
export type ChannelRow = { id: string; creator_id: string; platform: Platform; handle: string; followers: number | null; platform_channel_id: string };
export type StreamRow = {
  id: string;
  slug: string | null;
  channel_id: string;
  platform_video_id: string | null;
  title: string;
  category: string | null;
  started_at: string;
  ended_at: string | null;
  is_live: boolean;
  viewers: number | null;
  source_url: string | null;
  added_by: string | null;
};
export type MomentRow = { id: string; stream_id: string; title: string; start_seconds: number; end_seconds: number };
export type StatRow = { kind: string; target_id: string; average: number; votes: number };

export const STREAM_COLUMNS = "id, slug, channel_id, platform_video_id, title, category, started_at, ended_at, is_live, viewers, source_url, added_by";

export function initialsOf(name: string): string {
  const caps = name.match(/[A-ZÁÉÍÓÚÑ]/g) ?? [];
  return (caps.length >= 2 ? caps.slice(0, 2).join("") : name.slice(0, 2)).toUpperCase();
}

/** Identificador para el reproductor oficial, o undefined si no se puede insertar. */
function embedIdOf(s: StreamRow, channel: ChannelRow): string | undefined {
  if (channel.platform_channel_id.startsWith("demo-")) return undefined;
  const video = s.platform_video_id && !s.platform_video_id.startsWith("demo-") ? s.platform_video_id : undefined;
  if (s.is_live && channel.platform !== "youtube") return channel.handle;
  // Kick no ofrece reproductor insertable para videos grabados: se abre en Kick.
  if (channel.platform === "kick") return undefined;
  return video;
}

export function mapStream(s: StreamRow, channel: ChannelRow, creator: CreatorRow, stats: StatRow[], moments: MomentRow[]): Stream {
  const statOf = (kind: string, id: string) => stats.find((x) => x.kind === kind && x.target_id === id);
  const stat = statOf("stream", s.id);
  const durationMin = s.ended_at ? Math.max(0, Math.round((Date.parse(s.ended_at) - Date.parse(s.started_at)) / 60000)) : 0;
  return {
    id: s.slug ?? s.id,
    uuid: s.id,
    creatorSlug: creator.slug,
    creatorName: creator.name,
    creatorInitials: initialsOf(creator.name),
    title: s.title,
    platform: channel.platform,
    category: s.category ?? "",
    startedAt: s.started_at,
    durationMin,
    live: s.is_live,
    viewers: s.viewers ?? undefined,
    rating: stat ? Number(stat.average) : 0,
    votes: stat?.votes ?? 0,
    histogram: [],
    thermometer: [],
    moments: moments
      .filter((m) => m.stream_id === s.id)
      .sort((a, b) => a.start_seconds - b.start_seconds)
      .map((m) => {
        const ms = statOf("moment", m.id);
        return { id: m.id, uuid: m.id, title: m.title, start: m.start_seconds, end: m.end_seconds, rating: ms ? Number(ms.average) : 0 };
      }),
    embedId: embedIdOf(s, channel),
    sourceUrl: s.source_url ?? undefined,
    addedBy: s.added_by ?? undefined,
  };
}
