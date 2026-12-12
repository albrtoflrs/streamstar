import Link from "next/link";
import { CookieSettingsButton } from "./cookie-banner";

export function SiteFooter() {
  return (
    <footer style={{ borderTop: "1px solid var(--line)", marginTop: "auto" }}>
      <div className="ss-container" style={{ display: "grid", gap: "var(--space-4)", paddingBlock: "var(--space-6)" }}>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "var(--space-4)", justifyContent: "space-between" }}>
          <div style={{ display: "grid", gap: 4 }}>
            <strong style={{ font: "800 18px/24px var(--font-display)" }}>Califica. Reseña. Revive.</strong>
            <span className="ss-muted" style={{ fontSize: 14 }}>
              StreamStar no está afiliado a Twitch, YouTube ni Kick. Los videos se reproducen con sus reproductores oficiales.
            </span>
          </div>
          <p className="ss-muted" style={{ margin: 0, fontSize: 14, alignSelf: "end" }}>
            Versión de demostración con creadores ficticios.
          </p>
        </div>
        <nav aria-label="Textos legales">
          <ul className="ss-footer-links ss-muted">
            <li>
              <Link href="/terminos">Términos</Link>
            </li>
            <li>
              <Link href="/normas">Normas de la comunidad</Link>
            </li>
            <li>
              <Link href="/privacidad">Privacidad</Link>
            </li>
            <li>
              <Link href="/cookies">Cookies</Link>
            </li>
            <li>
              <Link href="/aviso-legal">Aviso legal</Link>
            </li>
            <li>
              <CookieSettingsButton />
            </li>
          </ul>
        </nav>
      </div>
    </footer>
  );
}
