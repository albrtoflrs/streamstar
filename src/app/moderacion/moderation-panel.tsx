"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { EmptyState } from "@/components/ui";
import { formatDate } from "@/lib/format";
import { getBrowserClient, useSessionUser } from "@/lib/supabase/client";

type ReportRow = { id: string; target_type: Target; target_id: string; reason: string; details: string | null; created_at: string };
type Target = "review" | "comment" | "moment" | "profile" | "stream";

type Case = {
  key: string;
  type: Target;
  targetId: string;
  reports: ReportRow[];
  preview: string;
  href?: string;
  hidden?: boolean;
  missing?: boolean;
};

const typeLabel: Record<Target, string> = {
  review: "Reseña",
  comment: "Comentario",
  moment: "Momento",
  profile: "Perfil",
  stream: "Stream",
};

const reasonLabel: Record<string, string> = {
  spam: "Spam",
  acoso: "Acoso",
  odio: "Odio",
  spoiler: "Spoiler",
  otro: "Otro",
};

/** Carga el contenido denunciado para poder decidir sin salir del panel. */
async function describe(type: Target, ids: string[]): Promise<Map<string, { preview: string; href?: string; hidden?: boolean }>> {
  const db = getBrowserClient();
  const out = new Map<string, { preview: string; href?: string; hidden?: boolean }>();
  if (!db || !ids.length) return out;
  const slugOf = async (streamIds: string[]) => {
    const { data } = streamIds.length ? await db.from("streams").select("id, slug, title").in("id", streamIds) : { data: [] };
    return new Map((data ?? []).map((s) => [s.id as string, s as { id: string; slug: string | null; title: string }]));
  };
  if (type === "review") {
    const { data } = await db.from("reviews").select("id, body, hidden, stream_id").in("id", ids);
    const streams = await slugOf([...new Set((data ?? []).map((r) => r.stream_id))]);
    for (const r of data ?? []) out.set(r.id, { preview: r.body, hidden: r.hidden, href: `/ver/?s=${streams.get(r.stream_id)?.slug ?? ""}` });
  } else if (type === "comment") {
    const { data } = await db.from("review_comments").select("id, body, hidden").in("id", ids);
    for (const c of data ?? []) out.set(c.id, { preview: c.body, hidden: c.hidden });
  } else if (type === "moment") {
    const { data } = await db.from("moments").select("id, title, stream_id").in("id", ids);
    const streams = await slugOf([...new Set((data ?? []).map((m) => m.stream_id))]);
    for (const m of data ?? []) out.set(m.id, { preview: m.title, href: `/ver/?s=${streams.get(m.stream_id)?.slug ?? ""}` });
  } else if (type === "stream") {
    const streams = await slugOf(ids);
    for (const [id, s] of streams) out.set(id, { preview: s.title, href: `/ver/?s=${s.slug ?? ""}` });
  } else {
    const { data } = await db.from("profiles").select("id, username, display_name, bio").in("id", ids);
    for (const p of data ?? []) out.set(p.id, { preview: `${p.display_name} (@${p.username})${p.bio ? ` · ${p.bio}` : ""}`, href: `/usuario/?u=${p.username}` });
  }
  return out;
}

export function ModerationPanel() {
  const user = useSessionUser();
  const [isMod, setIsMod] = useState<boolean | null>(null);
  const [cases, setCases] = useState<Case[] | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [notice, setNotice] = useState("");

  const load = useCallback(async () => {
    const db = getBrowserClient();
    if (!db) return;
    const { data: rows } = await db
      .from("reports")
      .select("id, target_type, target_id, reason, details, created_at")
      .eq("status", "pending")
      .order("created_at", { ascending: true })
      .limit(500);
    const list = (rows ?? []) as ReportRow[];
    const grouped = new Map<string, ReportRow[]>();
    for (const r of list) {
      const key = `${r.target_type}:${r.target_id}`;
      grouped.set(key, [...(grouped.get(key) ?? []), r]);
    }
    const types = [...new Set(list.map((r) => r.target_type))];
    const described = new Map<string, { preview: string; href?: string; hidden?: boolean }>();
    for (const t of types) {
      const info = await describe(t, [...new Set(list.filter((r) => r.target_type === t).map((r) => r.target_id))]);
      for (const [id, v] of info) described.set(`${t}:${id}`, v);
    }
    const next: Case[] = [...grouped.entries()].map(([key, reports]) => {
      const info = described.get(key);
      return {
        key,
        type: reports[0].target_type,
        targetId: reports[0].target_id,
        reports,
        preview: info?.preview ?? "Contenido no disponible (puede que ya se haya borrado).",
        href: info?.href,
        hidden: info?.hidden,
        missing: !info,
      };
    });
    next.sort((a, b) => b.reports.length - a.reports.length);
    setCases(next);
  }, []);

  useEffect(() => {
    const db = getBrowserClient();
    if (!db || !user) return;
    db.rpc("am_i_moderator").then(({ data }) => {
      setIsMod(data === true);
      if (data === true) load();
    });
  }, [user, load]);

  async function resolve(c: Case, action: "hide" | "delete" | "dismiss") {
    const db = getBrowserClient();
    if (!db) return;
    setBusy(c.key);
    setNotice("");
    let error: { message: string } | null = null;
    if (action === "hide") {
      const table = c.type === "review" ? "reviews" : "review_comments";
      ({ error } = await db.from(table).update({ hidden: true }).eq("id", c.targetId));
    } else if (action === "delete") {
      const table = c.type === "moment" ? "moments" : "streams";
      ({ error } = await db.from(table).delete().eq("id", c.targetId));
    }
    if (!error) {
      ({ error } = await db
        .from("reports")
        .update({ status: action === "dismiss" ? "dismissed" : "actioned" })
        .in(
          "id",
          c.reports.map((r) => r.id),
        ));
    }
    setBusy(null);
    if (error) {
      setNotice("No se pudo completar la acción. Inténtalo de nuevo.");
      return;
    }
    setNotice(action === "dismiss" ? "Denuncia descartada." : action === "hide" ? "Contenido ocultado." : "Contenido borrado.");
    load();
  }

  if (user === null) {
    return (
      <EmptyState scene="buscando" title="Entra para moderar" text="El panel es solo para el equipo de moderación.">
        <Link href="/entrar" className="ss-btn ss-btn--primary">
          Entrar
        </Link>
      </EmptyState>
    );
  }
  if (user === undefined || isMod === null) return <p className="ss-muted">Cargando…</p>;
  if (!isMod) return <EmptyState scene="buscando" title="Sin acceso" text="Tu cuenta no tiene permisos de moderación." />;
  if (cases === null) return <p className="ss-muted">Cargando denuncias…</p>;

  return (
    <div style={{ display: "grid", gap: "var(--space-4)" }}>
      <p role="status" aria-live="polite" className="ss-muted" style={{ margin: 0, minHeight: 20 }}>
        {notice || `${cases.length} ${cases.length === 1 ? "caso pendiente" : "casos pendientes"}`}
      </p>
      {cases.length === 0 ? (
        <EmptyState scene="dormida" title="Todo en orden" text="No hay denuncias pendientes." />
      ) : (
        cases.map((c) => (
          <article key={c.key} className="ss-card" style={{ maxWidth: "none", display: "grid", gap: "var(--space-3)" }}>
            <header style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
              <span className="ss-platform">{typeLabel[c.type]}</span>
              <strong>
                {c.reports.length} {c.reports.length === 1 ? "denuncia" : "denuncias"}
              </strong>
              <span className="ss-muted" style={{ fontSize: 13 }}>
                desde {formatDate(c.reports[0].created_at)}
              </span>
              {c.hidden && <span className="ss-muted" style={{ fontSize: 13 }}>· ya oculto</span>}
            </header>
            <blockquote style={{ margin: 0, paddingLeft: "var(--space-3)", borderLeft: "3px solid var(--line-strong)", whiteSpace: "pre-line", overflowWrap: "anywhere" }}>
              {c.preview.length > 600 ? `${c.preview.slice(0, 600)}…` : c.preview}
            </blockquote>
            <ul style={{ margin: 0, paddingLeft: "1.2em", fontSize: 14 }}>
              {c.reports.map((r) => (
                <li key={r.id}>
                  <b>{reasonLabel[r.reason] ?? r.reason}</b>
                  {r.details ? ` · ${r.details}` : ""}
                </li>
              ))}
            </ul>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              {c.href && (
                <Link href={c.href} className="ss-btn ss-btn--ghost ss-btn--sm">
                  Ver
                </Link>
              )}
              {(c.type === "review" || c.type === "comment") && !c.missing && !c.hidden && (
                <button type="button" className="ss-btn ss-btn--primary ss-btn--sm" disabled={busy === c.key} onClick={() => resolve(c, "hide")}>
                  Ocultar
                </button>
              )}
              {(c.type === "moment" || c.type === "stream") && !c.missing && (
                <button type="button" className="ss-btn ss-btn--primary ss-btn--sm" disabled={busy === c.key} onClick={() => resolve(c, "delete")}>
                  Borrar
                </button>
              )}
              <button type="button" className="ss-btn ss-btn--secondary ss-btn--sm" disabled={busy === c.key} onClick={() => resolve(c, "dismiss")}>
                {c.missing || c.hidden || c.type === "profile" ? "Marcar como resuelta" : "Descartar"}
              </button>
            </div>
          </article>
        ))
      )}
    </div>
  );
}
