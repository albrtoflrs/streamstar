import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage, Mail } from "@/components/legal-page";
import { legal } from "@/lib/legal";

export const metadata: Metadata = {
  title: "Términos de uso",
  description: "Las condiciones para usar StreamStar: tu cuenta, tu contenido, el contenido de los creadores y nuestras responsabilidades.",
};

export default function TermsPage() {
  return (
    <LegalPage
      title="Términos de uso"
      intro={
        <p>
          Estos términos son el acuerdo entre tú y {legal.ownerName}, responsable de StreamStar. Al crear una cuenta los aceptas. Si no
          estás de acuerdo, puedes seguir viendo la web sin registrarte, pero no podrás calificar ni publicar.
        </p>
      }
    >
      <h2>1. Qué es StreamStar</h2>
      <p>
        StreamStar es una red para calificar, reseñar y comentar streams, momentos y clips de creadores de Twitch, YouTube y Kick, y para
        ver sus mejores partes. Es gratis. StreamStar no está afiliado a Twitch, YouTube ni Kick, ni a los creadores que aparecen en la
        web, salvo que se indique lo contrario en su perfil.
      </p>

      <h2>2. Tu cuenta</h2>
      <ul>
        <li>
          Debes tener al menos {legal.minAge} años, o la edad mínima que exija tu país para usar servicios en línea por tu cuenta, si es
          mayor.
        </li>
        <li>Una persona, una cuenta. No crees cuentas para votar varias veces ni para suplantar a nadie.</li>
        <li>Eres responsable de lo que se haga con tu cuenta. Si crees que alguien entró sin permiso, avísanos.</li>
        <li>Tu nombre de usuario no puede imitar a otra persona, a un creador o a una marca, ni ser ofensivo.</li>
        <li>
          Puedes borrar tu cuenta cuando quieras desde tu perfil, en «Tu cuenta», o escribiendo a <Mail />.
        </li>
      </ul>

      <h2>3. Tu contenido</h2>
      <p>
        Tus notas, reseñas, comentarios y la foto de tu perfil siguen siendo tuyos. Al publicarlos nos das un permiso gratuito, no
        exclusivo y mundial para alojarlos, mostrarlos, adaptarlos al formato de la web (por ejemplo, recortar una vista previa) y
        usarlos en los cálculos de notas y rankings, mientras estén publicados. Si borras algo, dejamos de mostrarlo en un plazo
        razonable, aunque tu voto puede seguir contando de forma anónima en medias ya calculadas.
      </p>
      <p>
        Debes tener derecho a publicar lo que subes y cumplir las <Link href="/normas">normas de la comunidad</Link>. Las reseñas son
        opiniones personales sobre un stream: no representan la opinión de StreamStar.
      </p>

      <h2>4. Moderación</h2>
      <p>
        Cualquiera puede denunciar contenido. Podemos ocultar o borrar contenido, y suspender o cerrar cuentas, cuando incumplan estos
        términos, las normas o la ley. Salvo que sea urgente o la ley nos lo impida, te diremos qué hicimos y por qué, y podrás pedir
        que lo revisemos respondiendo a ese aviso o escribiendo a <Mail />.
      </p>

      <h2>5. Contenido de los creadores y de las plataformas</h2>
      <p>
        Los streams, clips, miniaturas, nombres y logotipos pertenecen a sus creadores y a las plataformas. StreamStar no copia ni aloja
        videos: los muestra con los reproductores oficiales de Twitch, YouTube y Kick, sujetos a sus propios términos. Los perfiles de
        creadores se forman con información pública y con lo que aporta la comunidad.
      </p>
      <p>
        Si eres creador y quieres corregir tu perfil, reclamarlo como tuyo o retirarlo, o si crees que algún contenido infringe tus
        derechos de autor o de imagen, escríbenos a <Mail /> indicando el enlace y qué derecho se ve afectado. Lo revisaremos y, si
        procede, lo retiraremos sin demora.
      </p>

      <h2>6. Lo que no se permite</h2>
      <ul>
        <li>Manipular notas o rankings con cuentas falsas, bots, scripts o acuerdos para votar.</li>
        <li>Intentar acceder a datos o cuentas de otras personas, o saltarse los límites técnicos de la web.</li>
        <li>Recopilar datos de la web de forma masiva sin nuestro permiso, salvo para buscadores que respeten robots.txt.</li>
        <li>Usar StreamStar para enviar publicidad no deseada o para cualquier actividad ilegal.</li>
      </ul>

      <h2>7. Disponibilidad y cambios</h2>
      <p>
        StreamStar está en una fase temprana. Haremos lo posible para que funcione bien, pero puede haber interrupciones, errores o
        cambios en las funciones. Podemos modificar estos términos: si el cambio es importante, te avisaremos antes de que se aplique y,
        si no lo aceptas, podrás borrar tu cuenta.
      </p>

      <h2>8. Responsabilidad</h2>
      <p>
        Ofrecemos StreamStar tal como está. No respondemos de las opiniones que publican los usuarios ni del contenido o la
        disponibilidad de Twitch, YouTube, Kick u otras webs enlazadas. Nada de lo anterior limita la responsabilidad que la ley no
        permita limitar, como la que deriva de dolo o negligencia grave, ni los derechos que te reconoce la ley como consumidor.
      </p>

      <h2>9. Ley aplicable y reclamaciones</h2>
      <p>
        Si tienes un problema, escríbenos primero a <Mail /> e intentaremos resolverlo en un plazo de 30 días. Estos términos se rigen
        por las leyes de {legal.ownerCountry}. Si usas StreamStar como consumidor, conservas la protección de las leyes de tu país de
        residencia y puedes acudir a los tribunales de tu domicilio.
      </p>
      <p>
        Datos del responsable en el <Link href="/aviso-legal">aviso legal</Link>. Cómo tratamos tus datos en la{" "}
        <Link href="/privacidad">política de privacidad</Link>.
      </p>
    </LegalPage>
  );
}
