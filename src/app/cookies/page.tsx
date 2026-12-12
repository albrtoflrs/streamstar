import type { Metadata } from "next";
import Link from "next/link";
import { CookieSettingsButton } from "@/components/cookie-banner";
import { LegalPage, LegalTable } from "@/components/legal-page";

export const metadata: Metadata = {
  title: "Política de cookies",
  description: "Qué cookies y almacenamiento usa StreamStar, para qué y cómo cambiar tu elección.",
};

const ref = "ssbdwmrqeqjcpxphuilv";

export default function CookiesPage() {
  return (
    <LegalPage
      title="Política de cookies"
      intro={
        <p>
          Una cookie es un pequeño archivo que una web guarda en tu navegador. StreamStar usa muy pocas: solo las necesarias para que
          funcione la sesión. No usamos analítica, publicidad ni píxeles de seguimiento.
        </p>
      }
    >
      <h2>Cambiar tu elección</h2>
      <p>
        Puedes cambiar o retirar tu consentimiento cuando quieras desde aquí o desde «Configurar cookies» en el pie de cualquier
        página: <CookieSettingsButton />. Te volveremos a preguntar a los 12 meses o si esta política cambia.
      </p>

      <h2>Necesarias</h2>
      <p>
        Hacen posible iniciar sesión y recordar tus preferencias. No necesitan tu consentimiento porque sin ellas no podríamos darte el
        servicio que pides, pero te las contamos igual.
      </p>
      <LegalTable>
        <thead>
          <tr>
            <th scope="col">Nombre</th>
            <th scope="col">De quién</th>
            <th scope="col">Para qué</th>
            <th scope="col">Duración</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>
              <code>sb-{ref}-auth-token</code> (puede dividirse en <code>.0</code>, <code>.1</code>…)
            </td>
            <td>StreamStar (propia, mediante Supabase)</td>
            <td>Mantener tu sesión iniciada.</td>
            <td>Hasta que cierres sesión, como máximo 400 días.</td>
          </tr>
          <tr>
            <td>
              <code>sb-{ref}-auth-token-code-verifier</code> y similares
            </td>
            <td>StreamStar (propia, mediante Supabase)</td>
            <td>Comprobar de forma segura el enlace de acceso o el regreso desde Google o Twitch.</td>
            <td>Se borra al completar el inicio de sesión.</td>
          </tr>
          <tr>
            <td>
              <code>ss-consent</code> (almacenamiento local, no es una cookie)
            </td>
            <td>StreamStar (propia)</td>
            <td>Recordar qué elegiste en este aviso.</td>
            <td>12 meses.</td>
          </tr>
        </tbody>
      </LegalTable>

      <h2>Reproductores externos (opcionales)</h2>
      <p>
        Los videos se ven con los reproductores oficiales de cada plataforma. No se carga ninguno hasta que pulsas «Reproducir». Si no
        aceptaste esta categoría, te preguntamos antes de cargarlo y puedes ver el video directamente en la plataforma. Al cargarse, la
        plataforma puede guardar sus propias cookies para reproducir el video, recordar tus ajustes, medir audiencias o, en algunos
        casos, personalizar anuncios. Esas cookies son de terceros: las controla cada empresa y sus nombres y duraciones pueden cambiar.
      </p>
      <LegalTable>
        <thead>
          <tr>
            <th scope="col">Plataforma</th>
            <th scope="col">Empresa</th>
            <th scope="col">Más información</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Twitch</td>
            <td>Twitch Interactive, Inc. (EE. UU.)</td>
            <td>
              <a href="https://www.twitch.tv/p/legal/cookie-policy/">Política de cookies de Twitch</a>
            </td>
          </tr>
          <tr>
            <td>YouTube (modo de privacidad mejorada, youtube-nocookie.com)</td>
            <td>Google LLC (EE. UU.)</td>
            <td>
              <a href="https://policies.google.com/technologies/cookies">Cómo usa Google las cookies</a>
            </td>
          </tr>
          <tr>
            <td>Kick</td>
            <td>Kick Streaming Pty Ltd</td>
            <td>
              <a href="https://kick.com/privacy-policy">Política de privacidad de Kick</a>
            </td>
          </tr>
        </tbody>
      </LegalTable>

      <h2>Imágenes de las plataformas</h2>
      <p>
        Las miniaturas y fotos de los creadores se cargan desde los servidores de Twitch, YouTube y Kick. Al mostrarlas, tu navegador les
        envía tu dirección IP, pero no les permitimos leer ni guardar cookies a través de StreamStar.
      </p>

      <h2>Cómo borrar las cookies en tu navegador</h2>
      <p>
        Además de este aviso, puedes borrar o bloquear cookies desde los ajustes de tu navegador (Safari, Chrome, Firefox o Edge). Si
        bloqueas las necesarias, no podrás iniciar sesión.
      </p>
      <p>
        Más detalles sobre cómo tratamos tus datos en la <Link href="/privacidad">política de privacidad</Link>.
      </p>
    </LegalPage>
  );
}
