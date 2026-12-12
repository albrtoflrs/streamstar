import { createClient } from "@supabase/supabase-js";
import type { Catalog, Creator, Stream } from "../catalog";
import { supabasePublishableKey, supabaseUrl } from "./env";
import { initialsOf, mapStream, STREAM_COLUMNS, type ChannelRow, type CreatorRow, type MomentRow, type StatRow, type StreamRow } from "./map";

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
    db.from("streams").select(STREAM_COLUMNS),
    db.from("moments").select("id, stream_id, title, start_seconds, end_seconds"),
    db.from("rating_stats").select("kind, target_id, average, votes"),
  ]);

  const creatorRows = must<CreatorRow[]>("creators", creatorsRes);
  const channelRows = must<ChannelRow[]>("channels", channelsRes);
  const streamRows = must<StreamRow[]>("streams", streamsRes);
  const momentRows = must<MomentRow[]>("moments", momentsRes);
  const stats = must<StatRow[]>("rating_stats", statsRes);

  const creators: Creator[] = creatorRows.map((c) => {
    const channels = channelRows.filter((ch) => ch.creator_id === c.id);
    return {
      uuid: c.id,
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
    return channel && creatorRow ? [mapStream(s, channel, creatorRow, stats, momentRows)] : [];
  });

  return { creators, streams };
}
