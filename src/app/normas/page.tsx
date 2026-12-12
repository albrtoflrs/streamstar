import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage, Mail } from "@/components/legal-page";

export const metadata: Metadata = {
  title: "Normas de la comunidad",
  description: "Cómo calificar, reseñar y comentar en StreamStar: critica el stream, respeta a las personas.",
};

export default function RulesPage() {
  return (
    <LegalPage
      title="Normas de la comunidad"
      intro={
        <p>
          StreamStar funciona si las notas son honestas y las reseñas se pueden leer sin miedo. La idea es sencilla:{" "}
          <strong>critica el stream, respeta a las personas</strong>.
        </p>
      }
    >
      <h2>Califica con honestidad</h2>
      <ul>
        <li>Califica lo que viste. Si solo viste una parte, dilo en tu reseña.</li>
        <li>Un voto por persona. Nada de cuentas extra, bots ni campañas para subir o hundir a un creador.</li>
        <li>No ofrezcas ni aceptes nada a cambio de notas o reseñas. Si tienes relación con el creador, indícalo.</li>
      </ul>

      <h2>Reseña el stream, no a la persona</h2>
      <ul>
        <li>Puedes decir que un stream fue aburrido, caótico o malo. No ataques el físico, el origen, la religión, el género, la orientación ni la discapacidad de nadie.</li>
        <li>Nada de acoso, amenazas, insultos repetidos ni campañas contra un creador o un usuario.</li>
        <li>No publiques datos privados de nadie: direcciones, teléfonos, documentos, familia o lo que no hayan hecho público.</li>
        <li>Marca como spoiler lo que destripe un final, un giro o el resultado de una partida o una competición.</li>
      </ul>

      <h2>Contenido que no cabe aquí</h2>
      <ul>
        <li>Contenido sexual explícito y, en ningún caso, nada que sexualice a menores.</li>
        <li>Discurso de odio, apología de la violencia o del terrorismo.</li>
        <li>Spam, publicidad, enlaces engañosos o malware.</li>
        <li>Contenido que infrinja derechos de autor, como enlaces a copias piratas de un stream.</li>
        <li>Suplantar a otra persona, a un creador o a StreamStar.</li>
      </ul>

      <h2>Qué pasa si alguien las incumple</h2>
      <p>
        Según la gravedad y si se repite, podemos ocultar el contenido, avisar, limitar la cuenta un tiempo o cerrarla. Los casos graves,
        como amenazas reales o abuso de menores, se cierran de inmediato y pueden comunicarse a las autoridades.
      </p>
      <p>
        Si ves algo que incumple estas normas, escríbenos a <Mail /> con el enlace. Si no estás de acuerdo con una
        decisión sobre tu contenido, puedes pedir que la revisemos.
      </p>
      <p>
        Estas normas forman parte de los <Link href="/terminos">términos de uso</Link>.
      </p>
    </LegalPage>
  );
}
