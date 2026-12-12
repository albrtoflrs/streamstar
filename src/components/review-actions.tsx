"use client";

import Link from "next/link";
import { useCallback, useState } from "react";
import { formatCount, formatDate } from "@/lib/format";
import { getBrowserClient, useSessionUser } from "@/lib/supabase/client";
import { CommentIcon, HeartIcon } from "./icons";
import { ReportButton } from "./report-button";

type Comment = { id: string; userId: string; author: string; username: string; body: string; createdAt: string };

/** «Me gusta» y comentarios bajo una reseña (solo con Supabase). */
export function ReviewActions({
  reviewId,
  likes: initialLikes,
  liked: initialLiked,
  comments: initialComments,
  extra,
}: {
  reviewId: string;
  likes: number;
  liked: boolean;
  comments: number;
  extra?: React.ReactNode;
}) {
  const user = useSessionUser();
  const [likes, setLikes] = useState(initialLikes);
  const [liked, setLiked] = useState(initialLiked);
  const [busy, setBusy] = useState(false);
  const [open, setOpen] = useState(false);
  const [count, setCount] = useState(initialComments);
  const [items, setItems] = useState<Comment[] | null>(null);
  const [body, setBody] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function toggleLike() {
    const db = getBrowserClient();
    if (!db || !user || busy) return;
    setBusy(true);
    const next = !liked;
    setLiked(next);
    setLikes((n) => n + (next ? 1 : -1));
    const { error: e } = next
      ? await db.from("review_likes").insert({ review_id: reviewId, user_id: user.id })
      : await db.from("review_likes").delete().eq("review_id", reviewId).eq("user_id", user.id);
    if (e && !(next && e.code === "23505")) {
      setLiked(!next);
      setLikes((n) => n + (next ? -1 : 1));
    }
    setBusy(false);
  }

  const load = useCallback(async () => {
    const db = getBrowserClient();
    if (!db) return;
    const { data } = await db.from("review_comments").select("id, user_id, body, created_at").eq("review_id", reviewId).order("created_at").limit(200);
    const rows = data ?? [];
    const ids = [...new Set(rows.map((r) => r.user_id))];
    const { data: profiles } = ids.length ? await db.from("profiles").select("id, username, display_name").in("id", ids) : { data: [] };
    const list = rows.map((r) => {
      const p = profiles?.find((x) => x.id === r.user_id);
      return { id: r.id, userId: r.user_id, author: p?.display_name ?? "usuario", username: p?.username ?? "", body: r.body, createdAt: r.created_at };
    });
    setItems(list);
    setCount(list.length);
  }, [reviewId]);

  function toggleComments() {
    const next = !open;
    setOpen(next);
    if (next && items === null) load();
  }

  async function send(event: React.FormEvent) {
    event.preventDefault();
    const db = getBrowserClient();
    const text = body.trim();
    if (!db || !user || !text) return;
    setSending(true);
    setError(null);
    const { error: e } = await db.from("review_comments").insert({ review_id: reviewId, user_id: user.id, body: text });
    setSending(false);
    if (e) {
      setError(e.message.includes("límite") ? e.message : "No se pudo publicar el comentario.");
      return;
    }
    setBody("");
    load();
  }

  async function remove(id: string) {
    const db = getBrowserClient();
    if (!db) return;
    const { error: e } = await db.from("review_comments").delete().eq("id", id);
    if (!e) load();
  }

  return (
    <div style={{ display: "grid", gap: "var(--space-3)" }}>
      <div style={{ display: "flex", alignItems: "center", gap: "var(--space-2)", flexWrap: "wrap" }}>
        {user ? (
          <button
            type="button"
            className="ss-chipbtn"
            aria-pressed={liked}
            onClick={toggleLike}
            disabled={busy}
            aria-label={liked ? "Quitar me gusta" : "Me gusta"}
          >
            <HeartIcon width={16} height={16} fill={liked ? "currentColor" : "none"} />
            <span className="ss-num">{formatCount(likes)}</span>
          </button>
        ) : (
          <Link href="/entrar" className="ss-chipbtn" aria-label="Entra para dar me gusta">
            <HeartIcon width={16} height={16} />
            <span className="ss-num">{formatCount(likes)}</span>
          </Link>
        )}
        <button type="button" className="ss-chipbtn" aria-expanded={open} onClick={toggleComments}>
          <CommentIcon width={16} height={16} />
          <span className="ss-num">{formatCount(count)}</span>
          <span className="ss-sr">comentarios</span>
        </button>
        {extra}
      </div>

      {open && (
        <div className="ss-comments">
          {items === null ? (
            <p className="ss-muted" style={{ margin: 0, fontSize: 14 }}>
              Cargando…
            </p>
          ) : items.length ? (
            <ul>
              {items.map((c) => (
                <li key={c.id}>
                  <span style={{ fontSize: 13 }}>
                    {c.username ? (
                      <Link href={`/usuario/?u=${c.username}`} className="ss-author-link">
                        <b>{c.author}</b>
                      </Link>
                    ) : (
                      <b>{c.author}</b>
                    )}{" "}
                    <span className="ss-muted">· {formatDate(c.createdAt)}</span>
                  </span>
                  <p style={{ margin: "2px 0 0", whiteSpace: "pre-line", overflowWrap: "anywhere" }}>{c.body}</p>
                  <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center", marginTop: 4 }}>
                    {user?.id === c.userId ? (
                      <button type="button" className="ss-linkbtn ss-muted" style={{ fontSize: 13 }} onClick={() => remove(c.id)}>
                        Borrar
                      </button>
                    ) : (
                      <ReportButton type="comment" targetId={c.id} compact />
                    )}
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="ss-muted" style={{ margin: 0, fontSize: 14 }}>
              Nadie ha comentado todavía.
            </p>
          )}
          {user ? (
            <form onSubmit={send} style={{ display: "grid", gap: "var(--space-2)" }}>
              <label htmlFor={`c-${reviewId}`} className="ss-sr">
                Escribe un comentario
              </label>
              <textarea
                id={`c-${reviewId}`}
                value={body}
                onChange={(e) => setBody(e.target.value)}
                maxLength={1000}
                rows={2}
                placeholder="Responde a esta reseña…"
                className="ss-textarea"
              />
              <div style={{ display: "flex", gap: "var(--space-3)", alignItems: "center", flexWrap: "wrap" }}>
                <button type="submit" className="ss-btn ss-btn--secondary ss-btn--sm" disabled={sending || !body.trim()}>
                  {sending ? "Enviando…" : "Comentar"}
                </button>
                <span role="alert" style={{ fontSize: 13, color: "var(--cherry-text)" }}>
                  {error}
                </span>
              </div>
            </form>
          ) : user === null ? (
            <p className="ss-muted" style={{ margin: 0, fontSize: 14 }}>
              <Link href="/entrar">Entra</Link> para comentar.
            </p>
          ) : null}
        </div>
      )}
    </div>
  );
}
