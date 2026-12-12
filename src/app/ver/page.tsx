import type { Metadata } from "next";
import { Suspense } from "react";
import { DynamicStream } from "./dynamic-stream";

export const metadata: Metadata = {
  title: "Stream",
  description: "Califica y reseña este stream en StreamStar.",
};

/** Ficha de streams recién añadidos: /ver/?s=slug. Tras la siguiente compilación tendrán su página estática. */
export default function DynamicStreamPage() {
  return (
    <Suspense fallback={<p className="ss-container ss-section ss-muted">Cargando stream…</p>}>
      <DynamicStream />
    </Suspense>
  );
}
