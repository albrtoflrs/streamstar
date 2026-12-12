"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { loadProfile, updateProfile, USERNAME_RE, type ProfileData } from "@/lib/profiles";
import { getBrowserClient, useSessionUser } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { formatDate, formatRating } from "@/lib/format";
import { AccountSection } from "./account-section";
import { ReportButton } from "./report-button";
import { Avatar, EmptyState, PlatformBadge, Stars } from "./ui";

/** Enlace al panel de moderación, solo para moderadores. */
function ModeratorLink() {
  const [mod, setMod] = useState(false);
  useEffect(() => {
    getBrowserClient()
      ?.rpc("am_i_moderator")
      .then(({ data }) => setMod(data === true));
  }, []);
  return mod ? (
    <Link href="/moderacion" className="ss-btn ss-btn--ghost">
      Panel de moderación
    </Link>
  ) : null;
}

type State = { kind: "loading" } | { kind: "missing" } | { kind: "error" } | { kind: "ready"; data: ProfileData };

function initialsOf(name: string) {
  return name.trim().slice(0, 2).toUpperCase() || "?";
}

/**
 * Perfil al estilo Letterboxd: cabecera, cifras, notas y reseñas.
 * Sin `username` muestra el perfil propio (y permite editarlo); con `username`, el de otra persona.
 */
export function ProfileView({ username }: { username?: string }) {
  const user = useSessionUser();
  const [state, setState] = useState<State>({ kind: "loading" });
  const [tab, setTab] = useState<"notas" | "resenas">("notas");
  const [editing, setEditing] = useState(false);
  const [reload, setReload] = useState(0);

  const own = !username;
  const target = username ? { username } : user ? { id: user.id } : null;
  const targetKey = username ?? user?.id ?? "";

  useEffect(() => {
    if (!target) return;
    let active = true;
    loadProfile(target)
      .then((data) => active && setState(data ? { kind: "ready", data } : { kind: "missing" }))
      .catch(() => active && setState({ kind: "error" }));
    return () => {
      active = false;
    };
    // target se reconstruye en cada render; targetKey resume su identidad.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [targetKey, reload]);

  if (!isSupabaseConfigured) {
    return <EmptyState scene="dormida" title="Perfiles no disponibles" text="Esta versión de demostración no está conectada a la base de datos." />;
  }

  if (own && user === null) {
    return (
      <EmptyState scene="buscando" title="Entra para ver tu perfil" text="Tu perfil reúne tus notas y tus reseñas.">
        <Link href="/entrar" className="ss-btn ss-btn--primary">
          Entrar
        </Link>
      </EmptyState>
    );
  }

  if (!username && !user) return <p className="ss-muted">Cargando…</p>;
  if (state.kind === "loading") return <p className="ss-muted">Cargando perfil…</p>;
  if (state.kind === "missing") {
    return <EmptyState scene="buscando" title="Este perfil no existe" text="Puede que haya cambiado de nombre de usuario." />;
  }
  if (state.kind === "error") {
    return <EmptyState scene="caida" title="No se pudo cargar el perfil" text="Revisa tu conexión e inténtalo de nuevo." />;
  }

  const { profile, ratings, reviews } = state.data;
  const isMine = Boolean(user && user.id === profile.id);
  const average = ratings.length ? ratings.reduce((sum, r) => sum + r.score, 0) / ratings.length : 0;

  return (
    <div style={{ display: "grid", gap: "var(--space-6)" }}>
      <header style={{ display: "flex", flexWrap: "wrap", gap: "var(--space-4)", alignItems: "center" }}>
        <Avatar initials={initialsOf(profile.displayName)} size={88} ring="brand" />
        <div style={{ display: "grid", gap: 4, minWidth: 0, flex: "1 1 220px" }}>
          <h1 className="ss-h1" style={{ overflowWrap: "anywhere" }}>
            {profile.displayName}
          </h1>
          <span className="ss-muted">
            @{profile.username} · desde {formatDate(profile.createdAt)}
          </span>
          {profile.bio && <p style={{ margin: "var(--space-2) 0 0", maxWidth: "60ch", whiteSpace: "pre-line" }}>{profile.bio}</p>}
        </div>
        {isMine && !editing && (
          <div style={{ display: "flex", gap: "var(--space-2)", flexWrap: "wrap" }}>
            <button type="button" className="ss-btn ss-btn--secondary" onClick={() => setEditing(true)}>
              Editar perfil
            </button>
            <ModeratorLink />
          </div>
        )}
        {!isMine && user !== undefined && (
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            <ReportButton type="profile" targetId={profile.id} />
          </div>
        )}
      </header>

      {isMine && editing && (
        <ProfileEditor
          data={state.data}
          onCancel={() => setEditing(false)}
          onSaved={() => {
            setEditing(false);
            setReload((n) => n + 1);
          }}
        />
      )}

      <dl className="ss-profile-stats">
        <div>
          <dt>Streams calificados</dt>
          <dd className="ss-num">{ratings.length}</dd>
        </div>
        <div>
          <dt>Reseñas</dt>
          <dd className="ss-num">{reviews.length}</dd>
        </div>
        <div>
          <dt>Nota media</dt>
          <dd className="ss-num">{ratings.length ? formatRating(average) : "—"}</dd>
        </div>
      </dl>

      <div>
        <div role="tablist" aria-label="Actividad" className="ss-tabs">
          <button type="button" role="tab" id="tab-notas" aria-controls="panel-notas" aria-selected={tab === "notas"} className="ss-tab" onClick={() => setTab("notas")}>
            Notas
          </button>
          <button type="button" role="tab" id="tab-resenas" aria-controls="panel-resenas" aria-selected={tab === "resenas"} className="ss-tab" onClick={() => setTab("resenas")}>
            Reseñas
          </button>
        </div>

        {tab === "notas" ? (
          <section id="panel-notas" role="tabpanel" aria-labelledby="tab-notas" style={{ paddingTop: "var(--space-4)" }}>
            {ratings.length ? (
              <ul className="ss-profile-list">
                {ratings.map((r) => (
                  <li key={r.stream.uuid}>
                    <Link href={`/stream/${r.stream.slug}`} className="ss-profile-item">
                      <span style={{ display: "grid", gap: 2, minWidth: 0 }}>
                        <strong className="ss-profile-item__title">{r.stream.title}</strong>
                        <span className="ss-muted" style={{ fontSize: 14, display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
                          <PlatformBadge platform={r.stream.platform} /> {r.stream.creatorName} · {formatDate(r.updatedAt)}
                        </span>
                      </span>
                      <Stars value={r.score} size="sm" label={`${formatRating(r.score)} de 5`} />
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <EmptyState
                scene="dormida"
                title={isMine ? "Todavía no has calificado nada" : "Sin notas todavía"}
                text={isMine ? "Entra en un stream terminado y ponle de media a cinco estrellas." : "Cuando califique streams, aparecerán aquí."}
              >
                {isMine && (
                  <Link href="/rankings" className="ss-btn ss-btn--secondary">
                    Ver streams
                  </Link>
                )}
              </EmptyState>
            )}
          </section>
        ) : (
          <section id="panel-resenas" role="tabpanel" aria-labelledby="tab-resenas" style={{ paddingTop: "var(--space-4)", display: "grid", gap: "var(--space-4)" }}>
            {reviews.length ? (
              reviews.map((r) => (
                <article key={r.id} className="ss-card ss-review" style={{ maxWidth: "none" }}>
                  <header className="ss-review__head">
                    <div className="ss-review__who" style={{ minWidth: 0 }}>
                      <Link href={`/stream/${r.stream.slug}`} style={{ color: "inherit" }}>
                        <b>{r.stream.title}</b>
                      </Link>
                      <span>
                        {r.stream.creatorName} · {formatDate(r.createdAt)}
                      </span>
                    </div>
                    {r.score > 0 && (
                      <span style={{ marginLeft: "auto" }}>
                        <Stars value={r.score} size="sm" />
                      </span>
                    )}
                  </header>
                  {r.spoiler ? (
                    <details>
                      <summary style={{ cursor: "pointer", fontWeight: 700 }}>Contiene spoilers · tocar para leer</summary>
                      <p className="ss-review__text" style={{ marginTop: "var(--space-2)" }}>
                        {r.body}
                      </p>
                    </details>
                  ) : (
                    <p className="ss-review__text">{r.body}</p>
                  )}
                </article>
              ))
            ) : (
              <EmptyState
                scene="buscando"
                title={isMine ? "Todavía no has escrito reseñas" : "Sin reseñas todavía"}
                text={isMine ? "Cuenta qué te pareció un stream desde su página." : "Cuando escriba reseñas, aparecerán aquí."}
              />
            )}
          </section>
        )}
      </div>

      {isMine && <p className="ss-muted" style={{ margin: 0, fontSize: 14 }}>Tus notas y reseñas son públicas. Tu email no se muestra.</p>}
      {isMine && <AccountSection userId={profile.id} username={profile.username} />}
    </div>
  );
}

const fieldStyle = {
  font: "400 16px/24px var(--font-sans)",
  color: "var(--ink)",
  background: "var(--bg-200)",
  border: "1px solid var(--line-strong)",
  borderRadius: "var(--radius-md)",
  padding: "var(--space-3) var(--space-4)",
  width: "100%",
} as const;

function ProfileEditor({ data, onCancel, onSaved }: { data: ProfileData; onCancel: () => void; onSaved: () => void }) {
  const [username, setUsername] = useState(data.profile.username);
  const [displayName, setDisplayName] = useState(data.profile.displayName);
  const [bio, setBio] = useState(data.profile.bio);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const usernameOk = USERNAME_RE.test(username.trim().toLowerCase());

  async function save(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    setError(null);
    const message = await updateProfile(data.profile.id, { username, displayName, bio });
    setSaving(false);
    if (message) setError(message);
    else onSaved();
  }

  return (
    <form onSubmit={save} className="ss-card" style={{ maxWidth: 560, display: "grid", gap: "var(--space-4)" }} aria-labelledby="edit-title">
      <h2 id="edit-title" style={{ margin: 0, font: "800 20px/26px var(--font-display)" }}>
        Editar perfil
      </h2>
      <div className="ss-field" style={{ maxWidth: "none" }}>
        <label htmlFor="pf-display">Nombre visible</label>
        <input id="pf-display" value={displayName} onChange={(e) => setDisplayName(e.target.value)} maxLength={40} required autoComplete="nickname" style={fieldStyle} />
      </div>
      <div className="ss-field" style={{ maxWidth: "none" }}>
        <label htmlFor="pf-user">Nombre de usuario</label>
        <input
          id="pf-user"
          value={username}
          onChange={(e) => setUsername(e.target.value.toLowerCase())}
          maxLength={24}
          required
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          aria-describedby="pf-user-hint"
          aria-invalid={!usernameOk}
          style={fieldStyle}
        />
        <span id="pf-user-hint" className="ss-field__hint">
          De 3 a 24 caracteres: letras minúsculas, números o _. Tu perfil público queda en /usuario/?u={username || "…"}
        </span>
      </div>
      <div className="ss-field" style={{ maxWidth: "none" }}>
        <label htmlFor="pf-bio">Biografía</label>
        <textarea id="pf-bio" value={bio} onChange={(e) => setBio(e.target.value)} maxLength={280} rows={3} aria-describedby="pf-bio-hint" style={{ ...fieldStyle, resize: "vertical" }} />
        <span id="pf-bio-hint" className="ss-field__hint">
          {bio.length}/280
        </span>
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "var(--space-3)" }}>
        <button type="submit" className="ss-btn ss-btn--primary" disabled={saving || !usernameOk}>
          {saving ? "Guardando…" : "Guardar"}
        </button>
        <button type="button" className="ss-btn ss-btn--ghost" onClick={onCancel}>
          Cancelar
        </button>
      </div>
      <p role="status" aria-live="polite" style={{ margin: 0, minHeight: 20, fontSize: 14, color: "var(--cherry-text)" }}>
        {error}
      </p>
    </form>
  );
}
