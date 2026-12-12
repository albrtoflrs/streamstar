"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { formatDate } from "@/lib/format";
import type { Platform } from "@/lib/platforms";
import { getBrowserClient, useSessionUser } from "@/lib/supabase/client";
import { LiveBadge, PlatformBadge } from "./ui";

type Item = { id: string; slug: string; title: string; live: boolean; startedAt: string; platform: Platform; creator: string };
type Row = {
  id: string;
  slug: string | null;
  title: string;
  is_live: boolean;
  started_at: string;
  channels: { platform: Platform; creator_id: string; creators: { name: string } | null } | null;
};

/** En el inicio: lo último de los creadores que sigues (solo con sesión y si sigues a alguien). */
export function FollowingFeed() {
  const user = useSessionUser();
  const [items, setItems] = useState<Item[] | null>(null);

  useEffect(() => {
    const db = getBrowserClient();
    if (!db || !user) return;
    let active = true;
    (async () => {
      const { data: follows } = await db.from("creator_follows").select("creator_id").eq("user_id", user.id).limit(500);
      const ids = (follows ?? []).map((f) => f.creator_id);
      if (!ids.length) return active && setItems([]);
      const { data } = await db
        .from("streams")
        .select("id, slug, title, is_live, started_at, channels!inner(platform, creator_id, creators(name))")
        .in("channels.creator_id", ids)
        .order("is_live", { ascending: false })
        .order("started_at", { ascending: false })
        .limit(8)
        .returns<Row[]>();
      if (!active) return;
      setItems(
        (data ?? []).map((s) => ({
          id: s.id,
          slug: s.slug ?? s.id,
          title: s.title,
          live: s.is_live,
          startedAt: s.started_at,
          platform: s.channels?.platform ?? "twitch",
          creator: s.channels?.creators?.name ?? "",
        })),
      );
    })();
    return () => {
      active = false;
    };
  }, [user]);

  if (!user || !items || !items.length) return null;

  return (
    <section className="ss-container ss-section" aria-labelledby="siguiendo">
      <div className="ss-section__head">
        <h2 id="siguiendo" className="ss-section__title">
          De los creadores que sigues
        </h2>
      </div>
      <ul className="ss-profile-list">
        {items.map((s) => (
          <li key={s.id}>
            <Link href={`/stream/${s.slug}`} className="ss-profile-item">
              <span style={{ display: "grid", gap: 2, minWidth: 0 }}>
                <strong className="ss-profile-item__title">{s.title}</strong>
                <span className="ss-muted" style={{ fontSize: 14, display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
                  <PlatformBadge platform={s.platform} /> {s.creator} · {formatDate(s.startedAt)}
                </span>
              </span>
              {s.live && <LiveBadge />}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
