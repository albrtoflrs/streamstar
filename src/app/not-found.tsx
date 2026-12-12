import Link from "next/link";
import { StreamRedirect } from "@/components/stream-redirect";
import { EmptyState } from "@/components/ui";

export default function NotFound() {
  return (
    <div className="ss-container" style={{ display: "grid", placeItems: "center", paddingBlock: "var(--space-8)" }}>
      <StreamRedirect />
      <div style={{ width: "100%", maxWidth: 420 }}>
        <EmptyState scene="caida" title="Esta página se cayó del soporte" text="El enlace no existe o el stream se retiró del catálogo.">
          <Link href="/" className="ss-btn ss-btn--primary">
            Volver al inicio
          </Link>
        </EmptyState>
      </div>
    </div>
  );
}
