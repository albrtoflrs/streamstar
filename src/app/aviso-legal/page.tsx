import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage, Mail } from "@/components/legal-page";
import { legal } from "@/lib/legal";

export const metadata: Metadata = {
  title: "Aviso legal",
  description: "Quién es responsable de StreamStar y cómo contactar.",
};

export default function LegalNoticePage() {
  return (
    <LegalPage title="Aviso legal">
      <h2>Responsable de la web</h2>
      <ul>
        <li>Titular: {legal.ownerName}</li>
        <li>Documento de identidad o registro fiscal: {legal.ownerId}</li>
        <li>
          Domicilio: {legal.ownerAddress}, {legal.ownerCountry}
        </li>
        <li>
          Email: <Mail />
        </li>
        <li>
          Web: <a href={legal.siteUrl}>{legal.siteUrl}</a>
        </li>
      </ul>

      <h2>Propiedad intelectual</h2>
      <p>
        El nombre StreamStar, el logotipo, el diseño y el código de la web pertenecen a su titular o se usan con licencia. La fuente
        Figtree se usa bajo la licencia SIL Open Font License. Los nombres, logotipos, miniaturas y videos de Twitch, YouTube, Kick y de
        los creadores pertenecen a sus dueños y se muestran solo para identificar y comentar su contenido.
      </p>

      <h2>Enlaces y contenido de terceros</h2>
      <p>
        StreamStar enlaza y muestra contenido de otras plataformas que no controlamos. Si detectas un enlace o un contenido ilícito,
        avísanos a <Mail /> y lo retiraremos en cuanto lo comprobemos.
      </p>

      <p>
        Las condiciones de uso están en los <Link href="/terminos">términos de uso</Link> y el tratamiento de datos en la{" "}
        <Link href="/privacidad">política de privacidad</Link>.
      </p>
    </LegalPage>
  );
}
