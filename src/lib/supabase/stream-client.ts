"use client";

import type { Stream } from "../catalog";
import { getBrowserClient } from "./client";
import { mapStream, STREAM_COLUMNS, type ChannelRow, type CreatorRow, type MomentRow, type StatRow, type StreamRow } from "./map";

type Row = StreamRow & { channels: (ChannelRow & { creators: CreatorRow | null }) | null };

/** Carga un stream por su slug desde el navegador (para los añadidos después de la última compilación). */
export async function loadStreamBySlug(slug: string): Promise<{ stream: Stream; creator: { slug: string; name: string } } | null> {
  const db = getBrowserClient();
  if (!db) return null;
  const { data, error } = await db
    .from("streams")
    .select(`${STREAM_COLUMNS}, channels(id, creator_id, platform, handle, followers, platform_channel_id, creators(id, slug, name, bio, language))`)
    .eq("slug", slug)
    .maybeSingle<Row>();
  if (error) throw error;
  if (!data || !data.channels?.creators) return null;
  const [{ data: moments }, { data: stats }] = await Promise.all([
    db.from("moments").select("id, stream_id, title, start_seconds, end_seconds").eq("stream_id", data.id),
    db.from("rating_stats").select("kind, target_id, average, votes").eq("target_id", data.id),
  ]);
  const { creators, ...channel } = data.channels;
  const stream = mapStream(data, channel, creators, (stats ?? []) as StatRow[], (moments ?? []) as MomentRow[]);
  return { stream, creator: { slug: creators.slug, name: creators.name } };
}
