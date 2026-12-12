"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { StreamDetail } from "@/components/stream-detail";
import { EmptyState } from "@/components/ui";
import type { Stream } from "@/lib/catalog";
import { loadStreamBySlug } from "@/lib/supabase/stream-client";

type State = { kind: "loading" } | { kind: "missing" } | { kind: "error" } | { kind: "ready"; stream: Stream; creator: { slug: string; name: string } };

export function DynamicStream() {
  const slug = useSearchParams().get("s") ?? "";
  const [state, setState] = useState<State>({ kind: "loading" });

  useEffect(() => {
    if (!/^[a-z0-9-]{3,80}$/.test(slug)) {
      queueMicrotask(() => setState({ kind: "missing" }));
      return;
    }
    let active = true;
    loadStreamBySlug(slug)
      .then((r) => active && setState(r ? { kind: "ready", ...r } : { kind: "missing" }))
      .catch(() => active && setState({ kind: "error" }));
    return () => {
      active = false;
    };
  }, [slug]);

  useEffect(() => {
    if (state.kind === "ready") document.title = `${state.stream.title} · ${state.creator.name} · StreamStar`;
  }, [state]);

  if (state.kind === "ready") {
    // Los creadores nuevos aún no tienen página estática: no enlazamos hasta la próxima compilación.
    return <StreamDetail stream={state.stream} creator={state.creator} reviews={[]} creatorLinked={false} />;
  }

  return (
    <div className="ss-container ss-section">
      {state.kind === "loading" ? (
        <p className="ss-muted">Cargando stream…</p>
      ) : (
        <EmptyState
          scene="caida"
          title={state.kind === "missing" ? "Este stream no existe" : "No se pudo cargar el stream"}
          text={state.kind === "missing" ? "Puede que el enlace esté mal o que se haya retirado." : "Revisa tu conexión e inténtalo de nuevo."}
        >
          <Link href="/" className="ss-btn ss-btn--primary">
            Volver al inicio
          </Link>
        </EmptyState>
      )}
    </div>
  );
}
