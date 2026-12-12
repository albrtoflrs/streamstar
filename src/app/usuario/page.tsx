import type { Metadata } from "next";
import { Suspense } from "react";
import { PublicProfile } from "./public-profile";

export const metadata: Metadata = {
  title: "Perfil",
  description: "Notas y reseñas de un miembro de StreamStar.",
};

/** Perfil público: /usuario/?u=nombre. Una sola página estática que lee el nombre en el navegador. */
export default function UserPage() {
  return (
    <div className="ss-container ss-section">
      <Suspense fallback={<p className="ss-muted">Cargando perfil…</p>}>
        <PublicProfile />
      </Suspense>
    </div>
  );
}
