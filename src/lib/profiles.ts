"use client";

import type { Platform } from "./platforms";
import { getBrowserClient } from "./supabase/client";

export type Profile = {
  id: string;
  username: string;
  displayName: string;
  avatarUrl: string | null;
  bio: string;
  createdAt: string;
};

export type ProfileStream = {
  uuid: string;
  slug: string;
  title: string;
  platform: Platform;
  creatorName: string;
  creatorSlug: string;
};

export type ProfileRating = { stream: ProfileStream; score: number; updatedAt: string };
export type ProfileReview = { id: string; stream: ProfileStream; body: string; spoiler: boolean; createdAt: string; score: number };

export type ProfileData = { profile: Profile; ratings: ProfileRating[]; reviews: ProfileReview[] };

export const USERNAME_RE = /^[a-z0-9_]{3,24}$/;

type ProfileRow = { id: string; username: string; display_name: string; avatar_url: string | null; bio: string | null; created_at: string };
type StreamRow = {
  id: string;
  slug: string | null;
  title: string;
  channels: { platform: Platform; creators: { name: string; slug: string } | null } | null;
};

const PROFILE_COLUMNS = "id, username, display_name, avatar_url, bio, created_at";

function toProfile(row: ProfileRow): Profile {
  return {
    id: row.id,
    username: row.username,
    displayName: row.display_name,
    avatarUrl: row.avatar_url,
    bio: row.bio ?? "",
    createdAt: row.created_at,
  };
}

/** Carga un perfil (por id o por nombre de usuario) con sus notas y reseñas de streams. */
export async function loadProfile(by: { id: string } | { username: string }): Promise<ProfileData | null> {
  const db = getBrowserClient();
  if (!db) return null;

  const query = db.from("profiles").select(PROFILE_COLUMNS);
  const { data: row, error } = await ("id" in by ? query.eq("id", by.id) : query.eq("username", by.username.toLowerCase())).maybeSingle<ProfileRow>();
  if (error) throw error;
  if (!row) return null;

  const [ratingsRes, reviewsRes] = await Promise.all([
    db.from("ratings").select("target_id, score, updated_at").eq("user_id", row.id).eq("kind", "stream").order("updated_at", { ascending: false }).limit(200),
    db.from("reviews").select("id, stream_id, body, has_spoilers, created_at").eq("user_id", row.id).order("created_at", { ascending: false }).limit(100),
  ]);
  if (ratingsRes.error) throw ratingsRes.error;
  if (reviewsRes.error) throw reviewsRes.error;

  const ratingRows = ratingsRes.data as Array<{ target_id: string; score: number; updated_at: string }>;
  const reviewRows = reviewsRes.data as Array<{ id: string; stream_id: string; body: string; has_spoilers: boolean; created_at: string }>;

  const ids = [...new Set([...ratingRows.map((r) => r.target_id), ...reviewRows.map((r) => r.stream_id)])];
  const streams = new Map<string, ProfileStream>();
  if (ids.length) {
    const { data, error: streamsError } = await db
      .from("streams")
      .select("id, slug, title, channels(platform, creators(name, slug))")
      .in("id", ids)
      .returns<StreamRow[]>();
    if (streamsError) throw streamsError;
    for (const s of data ?? []) {
      streams.set(s.id, {
        uuid: s.id,
        slug: s.slug ?? s.id,
        title: s.title,
        platform: s.channels?.platform ?? "twitch",
        creatorName: s.channels?.creators?.name ?? "",
        creatorSlug: s.channels?.creators?.slug ?? "",
      });
    }
  }

  const scoreOf = new Map(ratingRows.map((r) => [r.target_id, Number(r.score)]));

  return {
    profile: toProfile(row),
    ratings: ratingRows.flatMap((r) => {
      const stream = streams.get(r.target_id);
      return stream ? [{ stream, score: Number(r.score), updatedAt: r.updated_at }] : [];
    }),
    reviews: reviewRows.flatMap((r) => {
      const stream = streams.get(r.stream_id);
      return stream
        ? [{ id: r.id, stream, body: r.body, spoiler: r.has_spoilers, createdAt: r.created_at, score: scoreOf.get(r.stream_id) ?? 0 }]
        : [];
    }),
  };
}

export type ProfileUpdate = { username: string; displayName: string; bio: string };

/** Guarda los cambios del propio perfil. Devuelve un mensaje de error legible o null. */
export async function updateProfile(id: string, changes: ProfileUpdate): Promise<string | null> {
  const db = getBrowserClient();
  if (!db) return "No hay conexión con la base de datos.";
  const username = changes.username.trim().toLowerCase();
  const displayName = changes.displayName.trim();
  const bio = changes.bio.trim();
  if (!USERNAME_RE.test(username)) return "El nombre de usuario debe tener de 3 a 24 caracteres: letras minúsculas, números o _.";
  if (!displayName || displayName.length > 40) return "El nombre visible debe tener entre 1 y 40 caracteres.";
  if (bio.length > 280) return "La biografía puede tener como máximo 280 caracteres.";
  const { error } = await db.from("profiles").update({ username, display_name: displayName, bio: bio || null }).eq("id", id);
  if (!error) return null;
  if (error.code === "23505") return "Ese nombre de usuario ya está en uso. Prueba con otro.";
  return "No se pudieron guardar los cambios. Inténtalo de nuevo.";
}
