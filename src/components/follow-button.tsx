"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { formatCount } from "@/lib/format";
import { getBrowserClient, useSessionUser } from "@/lib/supabase/client";

/** Seguir o dejar de seguir a un creador; muestra cuántas personas lo siguen en StreamStar. */
export function FollowCreatorButton({ creatorUuid }: { creatorUuid?: string }) {
  const user = useSessionUser();
  const [following, setFollowing] = useState(false);
  const [count, setCount] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const db = getBrowserClient();
    if (!db || !creatorUuid) return;
    let active = true;
    db.from("creator_follows")
      .select("user_id", { count: "exact", head: true })
      .eq("creator_id", creatorUuid)
      .then(({ count: n }) => active && setCount(n ?? 0));
    if (user) {
      db.from("creator_follows")
        .select("user_id")
        .eq("creator_id", creatorUuid)
        .eq("user_id", user.id)
        .maybeSingle()
        .then(({ data }) => active && setFollowing(Boolean(data)));
    }
    return () => {
      active = false;
    };
  }, [creatorUuid, user]);

  if (!creatorUuid) return null;

  async function toggle() {
    const db = getBrowserClient();
    if (!db || !user || !creatorUuid) return;
    setBusy(true);
    const next = !following;
    const { error } = next
      ? await db.from("creator_follows").insert({ user_id: user.id, creator_id: creatorUuid })
      : await db.from("creator_follows").delete().eq("user_id", user.id).eq("creator_id", creatorUuid);
    setBusy(false);
    if (error && !(next && error.code === "23505")) return;
    setFollowing(next);
    setCount((n) => (n ?? 0) + (next ? 1 : -1));
  }

  return (
    <div style={{ display: "flex", alignItems: "center", gap: "var(--space-3)", flexWrap: "wrap" }}>
      {user ? (
        <button
          type="button"
          className={following ? "ss-btn ss-btn--secondary" : "ss-btn ss-btn--primary"}
          aria-pressed={following}
          onClick={toggle}
          disabled={busy}
        >
          {following ? "Siguiendo" : "Seguir"}
        </button>
      ) : user === null ? (
        <Link href="/entrar" className="ss-btn ss-btn--primary">
          Seguir
        </Link>
      ) : null}
      {count !== null && (
        <span className="ss-muted" style={{ fontSize: 14 }}>
          {formatCount(count)} {count === 1 ? "seguidor" : "seguidores"} en StreamStar
        </span>
      )}
    </div>
  );
}
