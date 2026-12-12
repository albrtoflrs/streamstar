"use client";

import { getBrowserClient } from "./supabase/client";

/** Reúne todos tus datos en un JSON descargable (derecho de acceso y portabilidad). */
export async function exportMyData(userId: string): Promise<Blob> {
  const db = getBrowserClient();
  if (!db) throw new Error("Sin conexión");
  const [session, profile, ratings, liveVotes, reviews, comments, likes, moments, streams, creatorFollows, follows, reports] = await Promise.all([
    db.auth.getUser(),
    db.from("profiles").select("id, username, display_name, avatar_url, bio, diary_public, created_at").eq("id", userId).maybeSingle(),
    db.from("ratings").select("kind, target_id, score, created_at, updated_at").eq("user_id", userId),
    db.from("live_votes").select("stream_id, score, created_at").eq("user_id", userId),
    db.from("reviews").select("id, stream_id, body, has_spoilers, hidden, created_at, edited_at").eq("user_id", userId),
    db.from("review_comments").select("id, review_id, body, hidden, created_at").eq("user_id", userId),
    db.from("review_likes").select("review_id, created_at").eq("user_id", userId),
    db.from("moments").select("id, stream_id, title, start_seconds, end_seconds, created_at").eq("created_by", userId),
    db.from("streams").select("id, slug, title, source_url, started_at, created_at").eq("added_by", userId),
    db.from("creator_follows").select("creator_id, created_at").eq("user_id", userId),
    db.from("follows").select("followee_id, created_at").eq("follower_id", userId),
    db.from("reports").select("target_type, target_id, reason, details, status, created_at").eq("reporter_id", userId),
  ]);
  const user = session.data.user;
  const data = {
    exported_at: new Date().toISOString(),
    service: "StreamStar",
    account: user ? { id: user.id, email: user.email, created_at: user.created_at, providers: user.app_metadata?.providers ?? [] } : null,
    profile: profile.data,
    ratings: ratings.data ?? [],
    live_votes: liveVotes.data ?? [],
    reviews: reviews.data ?? [],
    review_comments: comments.data ?? [],
    review_likes: likes.data ?? [],
    moments: moments.data ?? [],
    streams_added: streams.data ?? [],
    creator_follows: creatorFollows.data ?? [],
    follows: follows.data ?? [],
    reports: reports.data ?? [],
  };
  return new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
}

/** Borra la cuenta y todo lo asociado; después cierra la sesión. */
export async function deleteMyAccount(): Promise<string | null> {
  const db = getBrowserClient();
  if (!db) return "Sin conexión con la base de datos.";
  const { error } = await db.rpc("delete_my_account");
  if (error) return "No se pudo borrar la cuenta. Inténtalo de nuevo o escríbenos.";
  await db.auth.signOut({ scope: "local" });
  return null;
}
