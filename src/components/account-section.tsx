"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { deleteMyAccount, exportMyData } from "@/lib/account";

/** Tu cuenta: descargar tus datos y borrar la cuenta (con confirmación escrita). */
export function AccountSection({ userId, username }: { userId: string; username: string }) {
  const router = useRouter();
  const [exporting, setExporting] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [typed, setTyped] = useState("");
  const [deleting, setDeleting] = useState(false);
  const [message, setMessage] = useState("");

  async function download() {
    setExporting(true);
    setMessage("");
    try {
      const blob = await exportMyData(userId);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `streamstar-${username}-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch {
      setMessage("No se pudieron descargar tus datos. Inténtalo de nuevo.");
    }
    setExporting(false);
  }

  async function remove(event: React.FormEvent) {
    event.preventDefault();
    if (typed.trim().toUpperCase() !== "BORRAR") return;
    setDeleting(true);
    const error = await deleteMyAccount();
    setDeleting(false);
    if (error) {
      setMessage(error);
      return;
    }
    router.replace("/");
  }

  return (
    <section aria-labelledby="cuenta" className="ss-card" style={{ maxWidth: 560, display: "grid", gap: "var(--space-3)" }}>
      <h2 id="cuenta" style={{ margin: 0, font: "800 20px/26px var(--font-display)" }}>
        Tu cuenta
      </h2>
      <p className="ss-muted" style={{ margin: 0, fontSize: 14 }}>
        Descarga una copia de todo lo que guardamos sobre ti, en un archivo JSON.
      </p>
      <button type="button" className="ss-btn ss-btn--secondary" style={{ justifySelf: "start" }} onClick={download} disabled={exporting}>
        {exporting ? "Preparando…" : "Descargar mis datos"}
      </button>

      <hr style={{ border: 0, borderTop: "1px solid var(--line)", margin: "var(--space-2) 0" }} />

      {confirming ? (
        <form onSubmit={remove} style={{ display: "grid", gap: "var(--space-3)" }}>
          <p style={{ margin: 0 }}>
            Se borrarán tu perfil, tus notas, reseñas, comentarios, «me gusta» y seguimientos. <strong>No se puede deshacer.</strong> Los
            streams y momentos que añadiste se quedan, sin tu nombre.
          </p>
          <div className="ss-field" style={{ maxWidth: "none" }}>
            <label htmlFor="del-confirm">Escribe BORRAR para confirmar</label>
            <input
              id="del-confirm"
              value={typed}
              onChange={(e) => setTyped(e.target.value)}
              autoComplete="off"
              autoCapitalize="characters"
              className="ss-textarea"
              style={{ minHeight: "var(--tap-min)" }}
            />
          </div>
          <div style={{ display: "flex", gap: "var(--space-3)", flexWrap: "wrap" }}>
            <button type="submit" className="ss-btn ss-btn--live" disabled={deleting || typed.trim().toUpperCase() !== "BORRAR"}>
              {deleting ? "Borrando…" : "Borrar mi cuenta para siempre"}
            </button>
            <button type="button" className="ss-btn ss-btn--ghost" onClick={() => setConfirming(false)}>
              Cancelar
            </button>
          </div>
        </form>
      ) : (
        <button type="button" className="ss-btn ss-btn--ghost" style={{ justifySelf: "start", color: "var(--cherry-text)" }} onClick={() => setConfirming(true)}>
          Borrar mi cuenta
        </button>
      )}
      <p role="alert" style={{ margin: 0, minHeight: 20, fontSize: 14, color: "var(--cherry-text)" }}>
        {message}
      </p>
    </section>
  );
}
