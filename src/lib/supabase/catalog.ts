import { createClient } from "@supabase/supabase-js";
import type { Catalog, Creator, Stream } from "../catalog";
import type { Platform } from "../platforms";
import { supabasePublishableKey, supabaseUrl } from "./env";

type CreatorRow = { id: string; slug: string; name: string; bio: string | null; language: string };
type ChannelRow = { id: string; creator_id: string; platform: Platform; handle: string; followers: number | null; platform_channel_id: string };
type StreamRow = {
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
};
type MomentRow = { id: string; stream_id: string; title: string; start_seconds: number; end_seconds: number };
type StatRow = { kind: string; target_id: string; average: number; votes: number };

function initialsOf(name: string): string {
  const caps = name.match(/[A-ZÁÉÍÓÚÑ]/g) ?? [];
  return (caps.length >= 2 ? caps.slice(0, 2).join("") : name.slice(0, 2)).toUpperCase();
}

/** Lanza un error claro si una consulta falla: mejor una compilación rota que páginas vacías. */
function must<T>(label: string, result: { data: T | null; error: { message: string } | null }): T {
  if (result.error) throw new Error(`Supabase (${label}): ${result.error.message}`);
  return result.data ?? ([] as T);
}

/** Lee el catálogo público con la clave publicable (solo lectura, protegido por RLS). */
export async function loadCatalogFromSupabase(): Promise<Catalog> {
  const db = createClient(supabaseUrl, supabasePublishableKey, { auth: { persistSession: false, autoRefreshToken: false } });

  const [creatorsRes, channelsRes, streamsRes, momentsRes, statsRes] = await Promise.all([
    db.from("creators").select("id, slug, name, bio, language"),
    db.from("channels").select("id, creator_id, platform, handle, followers, platform_channel_id"),
    db.from("streams").select("id, slug, channel_id, platform_video_id, title, category, started_at, ended_at, is_live, viewers"),
    db.from("moments").select("id, stream_id, title, start_seconds, end_seconds"),
    db.from("rating_stats").select("kind, target_id, average, votes"),
  ]);

  const creatorRows = must<CreatorRow[]>("creators", creatorsRes);
  const channelRows = must<ChannelRow[]>("channels", channelsRes);
  const streamRows = must<StreamRow[]>("streams", streamsRes);
  const momentRows = must<MomentRow[]>("moments", momentsRes);
  const stats = must<StatRow[]>("rating_stats", statsRes);

  const statOf = (kind: string, id: string) => stats.find((s) => s.kind === kind && s.target_id === id);

  const creators: Creator[] = creatorRows.map((c) => {
    const channels = channelRows.filter((ch) => ch.creator_id === c.id);
    return {
      slug: c.slug,
      name: c.name,
      initials: initialsOf(c.name),
      bio: c.bio ?? "",
      language: c.language === "en" ? "en" : "es",
      channels: channels.map((ch) => ({ platform: ch.platform, handle: ch.handle })),
      followers: Math.max(0, ...channels.map((ch) => ch.followers ?? 0)),
    };
  });

  const streams: Stream[] = streamRows.flatMap((s) => {
    const channel = channelRows.find((ch) => ch.id === s.channel_id);
    const creatorRow = channel && creatorRows.find((c) => c.id === channel.creator_id);
    if (!channel || !creatorRow) return [];
    const stat = statOf("stream", s.id);
    const durationMin = s.ended_at ? Math.round((Date.parse(s.ended_at) - Date.parse(s.started_at)) / 60000) : 0;
    const embedId = s.platform_video_id && !s.platform_video_id.startsWith("demo-") ? s.platform_video_id : undefined;
    return [
      {
        id: s.slug ?? s.id,
        uuid: s.id,
        creatorSlug: creatorRow.slug,
        creatorName: creatorRow.name,
        creatorInitials: initialsOf(creatorRow.name),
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
        moments: momentRows
          .filter((m) => m.stream_id === s.id)
          .sort((a, b) => a.start_seconds - b.start_seconds)
          .map((m) => {
            const ms = statOf("moment", m.id);
            return { id: m.id, uuid: m.id, title: m.title, start: m.start_seconds, end: m.end_seconds, rating: ms ? Number(ms.average) : 0 };
          }),
        embedId: s.is_live && channel.platform !== "youtube" && !channel.platform_channel_id.startsWith("demo-") ? channel.handle : embedId,
      },
    ];
  });

  return { creators, streams };
}
