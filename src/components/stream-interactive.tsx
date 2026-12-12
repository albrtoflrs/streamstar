"use client";

/**
 * Partes de la página de stream que cambian a menudo y se cargan en el navegador
 * desde Supabase: nota al día con histograma, termómetro en vivo y reseñas.
 * Sin Supabase (modo demostración) muestran los datos que llegan por props.
 */

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import type { Review } from "@/lib/catalog";
import { getBrowserClient, useSessionUser } from "@/lib/supabase/client";
import { ReportButton } from "./report-button";
import { ReviewActions } from "./review-actions";
import { ReviewCard } from "./cards";
import { RateInput } from "./rate-input";
import { EmptyState, Score, Thermometer } from "./ui";

const HALF_STEPS = [0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5];

type Stats = { rating: number; votes: number; histogram: number[] };

/** Nota oficial + histograma, recargados tras votar. */
export function LiveScore({ streamUuid, initial, minVotes }: { streamUuid?: string; initial: Stats; minVotes: number }) {
  const [stats, setStats] = useState(initial);

  const fetchStats = useCallback(async (): Promise<Stats | null> => {
    const supabase = getBrowserClient();
    if (!supabase || !streamUuid) return null;
    const { data } = await supabase.from("rating_histogram").select("score, votes").eq("kind", "stream").eq("target_id", streamUuid);
    if (!data) return null;
    const histogram = HALF_STEPS.map((step) => data.filter((r) => Number(r.score) === step).reduce((n, r) => n + r.votes, 0));
    const votes = histogram.reduce((a, b) => a + b, 0);
    const rating = votes ? HALF_STEPS.reduce((n, step, i) => n + step * histogram[i], 0) / votes : 0;
    return { rating, votes, histogram };
  }, [streamUuid]);

  const reload = useCallback(() => {
    fetchStats().then((next) => next && setStats(next));
  }, [fetchStats]);

  useEffect(() => {
    let active = true;
    fetchStats().then((next) => active && next && setStats(next));
    return () => {
      active = false;
    };
  }, [fetchStats]);

  return (
    <>
      <Score rating={stats.rating} votes={stats.votes} histogram={stats.histogram} minVotes={minVotes} />
      <RateInput mode="final" streamUuid={streamUuid} onSaved={reload} />
    </>
  );
}

/** Media de los votos del termómetro por tramos de 15 minutos. */
function bucket(votes: Array<{ score: number; created_at: string }>, from: number): number[] {
  if (!votes.length) return [];
  const size = 15 * 60 * 1000;
  const sums = new Map<number, { total: number; n: number }>();
  for (const v of votes) {
    const k = Math.floor((Date.parse(v.created_at) - from) / size);
    const cur = sums.get(k) ?? { total: 0, n: 0 };
    sums.set(k, { total: cur.total + v.score, n: cur.n + 1 });
  }
  return [...sums.entries()].sort((a, b) => a[0] - b[0]).map(([, s]) => s.total / s.n);
}

export function LiveThermometer({
  streamUuid,
  startedAt,
  initial,
  live,
}: {
  streamUuid?: string;
  startedAt: string;
  initial: number[];
  live: boolean;
}) {
  const [points, setPoints] = useState(initial);

  const fetchPoints = useCallback(async (): Promise<number[] | null> => {
    const supabase = getBrowserClient();
    if (!supabase || !streamUuid) return null;
    const { data } = await supabase
      .from("live_votes")
      .select("score, created_at")
      .eq("stream_id", streamUuid)
      .order("created_at", { ascending: true })
      .limit(5000);
    return data ? bucket(data, Date.parse(startedAt)) : null;
  }, [streamUuid, startedAt]);

  const reload = useCallback(() => {
    fetchPoints().then((next) => next && setPoints(next));
  }, [fetchPoints]);

  useEffect(() => {
    let active = true;
    const run = () => fetchPoints().then((next) => active && next && setPoints(next));
    run();
    const timer = live ? window.setInterval(run, 60_000) : undefined;
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, [fetchPoints, live]);

  return (
    <>
      {points.length >= 2 ? (
        <Thermometer points={points} live={live} />
      ) : (
        <p className="ss-muted" style={{ margin: 0, fontSize: 14 }}>
          {live ? "El termómetro aparece con los primeros votos." : "Este stream no tuvo votos en vivo."}
        </p>
      )}
      {live && <RateInput mode="live" streamUuid={streamUuid} onSaved={reload} />}
    </>
  );
}

type ReviewRow = { id: string; user_id: string; body: string; has_spoilers: boolean; created_at: string };

export function Reviews({ streamUuid, initial }: { streamUuid?: string; initial: Review[] }) {
  const user = useSessionUser();
  const [reviews, setReviews] = useState<Review[]>(initial);
  const [mine, setMine] = useState<ReviewRow | null>(null);
  const [body, setBody] = useState("");
  const [spoiler, setSpoiler] = useState(false);
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  const fetchReviews = useCallback(async (): Promise<{ list: Review[]; mine: ReviewRow | null } | null> => {
    const supabase = getBrowserClient();
    if (!supabase || !streamUuid) return null;
    const { data: rows } = await supabase
      .from("reviews")
      .select("id, user_id, body, has_spoilers, created_at")
      .eq("stream_id", streamUuid)
      .order("created_at", { ascending: false })
      .limit(50);
    if (!rows) return null;
    const userIds = [...new Set(rows.map((r) => r.user_id))];
    const reviewIds = rows.map((r) => r.id);
    const [{ data: likeRows }, { data: commentRows }] = reviewIds.length
      ? await Promise.all([
          supabase.from("review_likes").select("review_id, user_id").in("review_id", reviewIds),
          supabase.from("review_comments").select("review_id").in("review_id", reviewIds),
        ])
      : [{ data: [] as Array<{ review_id: string; user_id: string }> }, { data: [] as Array<{ review_id: string }> }];
    const [{ data: profiles }, { data: ratings }] = await Promise.all([
      userIds.length
        ? supabase.from("profiles").select("id, username, display_name").in("id", userIds)
        : Promise.resolve({ data: [] as Array<{ id: string; username: string; display_name: string }> }),
      userIds.length
        ? supabase.from("ratings").select("user_id, score").eq("kind", "stream").eq("target_id", streamUuid).in("user_id", userIds)
        : Promise.resolve({ data: [] as Array<{ user_id: string; score: number }> }),
    ]);
    const list = rows.map((r) => {
      const p = profiles?.find((x) => x.id === r.user_id);
      const name = p?.username ?? "usuario";
      return {
        id: r.id,
        streamId: streamUuid,
        author: p?.display_name ?? name,
        authorUsername: p?.username,
        authorInitials: (p?.display_name ?? name).slice(0, 2).toUpperCase(),
        rating: Number(ratings?.find((x) => x.user_id === r.user_id)?.score ?? 0),
        text: r.body,
        spoiler: r.has_spoilers,
        likes: likeRows?.filter((l) => l.review_id === r.id).length ?? 0,
        liked: Boolean(user && likeRows?.some((l) => l.review_id === r.id && l.user_id === user.id)),
        comments: commentRows?.filter((c) => c.review_id === r.id).length ?? 0,
        createdAt: r.created_at,
      };
    });
    return { list, mine: user ? rows.find((r) => r.user_id === user.id) ?? null : null };
  }, [streamUuid, user]);

  const apply = useCallback((result: { list: Review[]; mine: ReviewRow | null } | null) => {
    if (!result) return;
    setReviews(result.list);
    setMine(result.mine);
    if (result.mine) {
      setBody(result.mine.body);
      setSpoiler(result.mine.has_spoilers);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetchReviews().then((result) => active && apply(result));
    return () => {
      active = false;
    };
  }, [fetchReviews, apply]);

  async function save(event: React.FormEvent) {
    event.preventDefault();
    const supabase = getBrowserClient();
    if (!supabase || !streamUuid || !user) return;
    const text = body.trim();
    if (!text) {
      setMessage("Escribe algo antes de publicar.");
      return;
    }
    setSaving(true);
    const { error } = mine
      ? await supabase.from("reviews").update({ body: text, has_spoilers: spoiler, edited_at: new Date().toISOString() }).eq("id", mine.id)
      : await supabase.from("reviews").insert({ stream_id: streamUuid, user_id: user.id, body: text, has_spoilers: spoiler });
    setSaving(false);
    setMessage(error ? "No se pudo guardar la reseña. Inténtalo de nuevo." : mine ? "Reseña actualizada." : "Reseña publicada.");
    if (!error) fetchReviews().then(apply);
  }

  const canWrite = Boolean(streamUuid && user);

  return (
    <div style={{ display: "grid", gap: "var(--space-4)", maxWidth: 720 }}>
      {canWrite ? (
        <form onSubmit={save} className="ss-card" style={{ padding: "var(--space-5)", display: "grid", gap: "var(--space-3)" }}>
          <label htmlFor="review-body" style={{ fontWeight: 700 }}>
            {mine ? "Tu reseña" : "Escribe tu reseña"}
          </label>
          <textarea
            id="review-body"
            value={body}
            onChange={(e) => setBody(e.target.value)}
            maxLength={5000}
            rows={4}
            placeholder="¿Qué te pareció este stream?"
            style={{
              font: "400 16px/24px var(--font-sans)",
              color: "var(--ink)",
              background: "var(--bg-200)",
              border: "1px solid var(--line-strong)",
              borderRadius: "var(--radius-md)",
              padding: "var(--space-3) var(--space-4)",
              resize: "vertical",
            }}
          />
          <label style={{ display: "flex", alignItems: "center", gap: "var(--space-2)", fontSize: 14 }}>
            <input type="checkbox" checked={spoiler} onChange={(e) => setSpoiler(e.target.checked)} style={{ width: 20, height: 20 }} />
            Contiene spoilers
          </label>
          <div style={{ display: "flex", alignItems: "center", gap: "var(--space-3)", flexWrap: "wrap" }}>
            <button type="submit" className="ss-btn ss-btn--primary" disabled={saving}>
              {saving ? "Guardando…" : mine ? "Actualizar reseña" : "Publicar reseña"}
            </button>
            <span role="status" aria-live="polite" className="ss-muted" style={{ fontSize: 14 }}>
              {message}
            </span>
          </div>
        </form>
      ) : streamUuid && user === null ? (
        <Link href="/entrar" className="ss-btn ss-btn--secondary" style={{ justifySelf: "start" }}>
          Entra para escribir una reseña
        </Link>
      ) : null}

      {reviews.length ? (
        reviews.map((r) => (
          <ReviewCard
            key={r.id}
            review={r}
            actions={
              streamUuid ? (
                <ReviewActions reviewId={r.id} likes={r.likes} liked={r.liked ?? false} comments={r.comments ?? 0} extra={<ReportButton type="review" targetId={r.id} />} />
              ) : undefined
            }
          />
        ))
      ) : (
        <EmptyState scene="esperando" title="Sé la primera reseña" text="Cuenta qué te pareció este stream. Puedes marcarla con aviso de spoiler." />
      )}
    </div>
  );
}
