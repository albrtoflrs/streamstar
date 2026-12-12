import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage, LegalTable, Mail } from "@/components/legal-page";
import { legal } from "@/lib/legal";

export const metadata: Metadata = {
  title: "Política de privacidad",
  description: "Qué datos trata StreamStar, para qué, con quién los comparte y cómo ejercer tus derechos.",
};

export default function PrivacyPage() {
  return (
    <LegalPage
      title="Política de privacidad"
      intro={
        <p>
          Aquí explicamos qué datos personales tratamos cuando usas StreamStar, para qué los usamos y qué puedes hacer con ellos. Lo
          esencial está en el resumen; el detalle, debajo.
        </p>
      }
    >
      <h2>Resumen</h2>
      <LegalTable className="ss-legal__summary">
        <tbody>
          <tr>
            <th scope="row">Responsable</th>
            <td>
              {legal.ownerName} · <Mail />
            </td>
          </tr>
          <tr>
            <th scope="row">Para qué</th>
            <td>Darte una cuenta, publicar tus notas y reseñas, moderar la comunidad y mantener la web segura.</td>
          </tr>
          <tr>
            <th scope="row">Base</th>
            <td>
              El contrato que aceptas al registrarte (los <Link href="/terminos">términos de uso</Link>), nuestro interés legítimo en la
              seguridad y la moderación, y tu consentimiento para las cookies de reproductores.
            </td>
          </tr>
          <tr>
            <th scope="row">Con quién</th>
            <td>Proveedores que alojan la web y la base de datos (Supabase y GitHub). No vendemos datos ni hacemos publicidad.</td>
          </tr>
          <tr>
            <th scope="row">Tus derechos</th>
            <td>Acceder, corregir, borrar, limitar, llevarte tus datos y oponerte. Escríbenos y respondemos en un mes como máximo.</td>
          </tr>
          <tr>
            <th scope="row">Qué es público</th>
            <td>Tu nombre de usuario, nombre visible, foto, biografía, notas y reseñas. Tu email nunca es público.</td>
          </tr>
        </tbody>
      </LegalTable>

      <h2>1. Quién es el responsable</h2>
      <p>
        El responsable del tratamiento es {legal.ownerName} ({legal.ownerId}), con domicilio en {legal.ownerAddress}, {legal.ownerCountry}.
        Para cualquier asunto de privacidad, escribe a <Mail />.
      </p>

      <h2>2. Qué datos tratamos y para qué</h2>
      <LegalTable>
        <thead>
          <tr>
            <th scope="col">Actividad</th>
            <th scope="col">Datos</th>
            <th scope="col">Finalidad y base</th>
            <th scope="col">Cuánto tiempo</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Cuenta</td>
            <td>
              Email; nombre de usuario y nombre visible; y, si entras con Google o Twitch, el identificador, nombre y foto que te
              comparten esas cuentas.
            </td>
            <td>Crear y mantener tu cuenta e iniciar sesión. Ejecución del contrato.</td>
            <td>Mientras tengas la cuenta.</td>
          </tr>
          <tr>
            <td>Perfil</td>
            <td>Foto y biografía, si decides completarlas.</td>
            <td>Mostrar tu perfil a la comunidad. Ejecución del contrato.</td>
            <td>Mientras tengas la cuenta, o hasta que los borres.</td>
          </tr>
          <tr>
            <td>Actividad</td>
            <td>Notas, votos en directo, reseñas, comentarios, «me gusta», a quién sigues y la fecha de cada acción.</td>
            <td>Publicarla, calcular las notas medias y los rankings. Ejecución del contrato.</td>
            <td>
              Mientras tengas la cuenta. Las medias ya calculadas pueden conservar tu voto de forma anónima y agregada.
            </td>
          </tr>
          <tr>
            <td>Moderación</td>
            <td>Denuncias que envías o recibes, el contenido denunciado y la decisión tomada.</td>
            <td>Aplicar las <Link href="/normas">normas de la comunidad</Link> y evitar abusos. Interés legítimo.</td>
            <td>Hasta 12 meses después de cerrar la denuncia, salvo que haga falta más tiempo para un reclamo legal.</td>
          </tr>
          <tr>
            <td>Seguridad</td>
            <td>Dirección IP, navegador y registros técnicos de acceso.</td>
            <td>Proteger la web, evitar el spam y las cuentas falsas, y limitar el número de votos. Interés legítimo.</td>
            <td>Según los plazos de registro de nuestros proveedores, normalmente días o pocas semanas.</td>
          </tr>
          <tr>
            <td>Contacto</td>
            <td>Lo que nos escribas y tu email.</td>
            <td>Responderte y atender tus solicitudes. Ejecución del contrato o interés legítimo.</td>
            <td>Hasta resolver tu consulta y 12 meses más.</td>
          </tr>
        </tbody>
      </LegalTable>
      <p>
        No pedimos datos sensibles, no tomamos decisiones automatizadas con efectos legales sobre ti y no creamos perfiles con fines
        publicitarios. El email es obligatorio para tener cuenta; el resto del perfil es opcional.
      </p>

      <h2>3. Qué es público</h2>
      <p>
        StreamStar es una red social: tu nombre de usuario, nombre visible, foto, biografía, notas y reseñas se ven en la web, también
        sin iniciar sesión, y pueden aparecer en buscadores. Piénsalo antes de publicar datos personales en una
        reseña.
      </p>

      <h2>4. Con quién compartimos datos</h2>
      <p>Solo con proveedores que necesitamos para que la web funcione, que tratan los datos siguiendo nuestras instrucciones:</p>
      <ul>
        <li>
          <strong>Supabase</strong>: base de datos, inicio de sesión y envío de los emails de acceso. Los servidores están en Estados
          Unidos (región us-east-1).
        </li>
        <li>
          <strong>GitHub</strong> (Microsoft): alojamiento de la web. Registra direcciones IP por motivos de seguridad.
        </li>
      </ul>
      <p>
        Si eliges iniciar sesión con <strong>Google</strong> o <strong>Twitch</strong>, esa empresa sabe que usas StreamStar y nos
        comparte los datos básicos de tu cuenta. Cuando cargas un reproductor o ves miniaturas de <strong>Twitch, YouTube o Kick</strong>,
        tu navegador se conecta a sus servidores, que reciben tu dirección IP y, en el caso de los reproductores, pueden usar cookies.
        Estas empresas actúan como responsables independientes con sus propias políticas.
      </p>
      <p>
        Solo daremos datos a una autoridad cuando la ley nos obligue. No vendemos ni alquilamos datos personales.
      </p>

      <h2>5. Transferencias internacionales</h2>
      <p>
        Nuestros proveedores guardan datos en Estados Unidos. Para quienes estén en el Espacio Económico Europeo, el Reino Unido u otros
        países con reglas parecidas, las transferencias se amparan en el Marco de Privacidad de Datos UE-EE. UU. cuando el proveedor
        está adherido, o en las cláusulas contractuales tipo de la Comisión Europea incluidas en sus acuerdos de tratamiento de datos.
      </p>

      <h2>6. Tus derechos</h2>
      <p>En cualquier momento puedes pedirnos:</p>
      <ul>
        <li>
          <strong>Acceso</strong>: saber qué datos tuyos tratamos y obtener una copia. Puedes descargarla tú mismo desde tu perfil, en
          «Tu cuenta».
        </li>
        <li>
          <strong>Rectificación</strong>: corregir datos inexactos. Casi todo lo puedes cambiar tú desde tu perfil.
        </li>
        <li>
          <strong>Supresión</strong>: borrar tu cuenta y tus datos. Puedes hacerlo tú mismo desde tu perfil; los streams y momentos que
          añadiste se conservan sin tu nombre.
        </li>
        <li>
          <strong>Limitación</strong>: que dejemos de usar tus datos mientras resolvemos una reclamación.
        </li>
        <li>
          <strong>Portabilidad</strong>: recibir tus notas y reseñas en un formato que puedas llevarte a otro servicio (la descarga del
          perfil es un archivo JSON).
        </li>
        <li>
          <strong>Oposición</strong>: que dejemos de tratar tus datos por interés legítimo, salvo que haya motivos legítimos imperiosos
          o tengamos que defendernos de un reclamo.
        </li>
        <li>
          <strong>Retirar tu consentimiento</strong>: por ejemplo, el de las cookies, desde «Configurar cookies» en el pie de página.
        </li>
      </ul>
      <h3>Cómo pedirlo</h3>
      <p>
        Escribe a <Mail /> desde el email de tu cuenta, para que podamos comprobar que eres tú sin pedirte más documentos. Es gratis y te
        responderemos en un mes como máximo; si la solicitud es compleja, podemos ampliar el plazo dos meses más y te avisaremos.
      </p>
      <p className="ss-legal__note">
        <strong>Modelo de email</strong>
        <br />
        Asunto: Solicitud de [acceso / rectificación / supresión / limitación / portabilidad / oposición]
        <br />
        Hola: soy [tu nombre de usuario en StreamStar] y, desde el email asociado a mi cuenta, solicito ejercer mi derecho de [derecho]
        sobre mis datos. [Si es rectificación: qué dato y cuál es el correcto.] Gracias.
      </p>
      <p>
        Si no estás conforme con nuestra respuesta, puedes reclamar ante la autoridad de protección de datos de tu país (por ejemplo, en
        España, la Agencia Española de Protección de Datos, <a href="https://www.aepd.es">aepd.es</a>). Si tu país no tiene una autoridad
        específica, puedes acudir a los tribunales o a los mecanismos de protección que reconozca tu ley, como el habeas data.
      </p>

      <h2>7. Menores</h2>
      <p>
        StreamStar es para personas de {legal.minAge} años o más, o de la edad mínima que exija tu país para usar servicios en línea por
        tu cuenta, si es mayor. Si sabemos que una cuenta es de alguien por debajo de esa edad, la borraremos. Si eres madre, padre o
        tutor y crees que tu hijo o hija se registró, escríbenos.
      </p>

      <h2>8. Seguridad</h2>
      <p>
        La web funciona solo con HTTPS, no te pide contraseña (entras con un enlace por email o con tu cuenta de Google o Twitch) y
        la base de datos aplica reglas por fila que impiden que nadie modifique datos que no son suyos. Ningún sistema es infalible: si
        detectamos una brecha que ponga en riesgo tus datos, te avisaremos y lo comunicaremos a la autoridad cuando la ley lo exija.
      </p>

      <h2>9. Cambios en esta política</h2>
      <p>
        Si cambiamos algo importante, lo avisaremos en la web o por email antes de que se aplique. La fecha de arriba indica la última
        versión.
      </p>
    </LegalPage>
  );
}
