import { Link } from "react-router-dom";
import { useAuth } from "../app/AuthProvider";
import { surface } from "../components/ui/styles";

export function PrivacyPage({ onClose }: { onClose?: () => void } = {}) {
  const { user } = useAuth();
  const content = (
    <article className={`${surface} mx-auto max-w-3xl space-y-5 p-7 sm:p-10`}>
      {onClose ? (
        <button
          type="button"
          onClick={onClose}
          className="text-sm font-semibold text-violet-600 dark:text-violet-300"
        >
          ← Volver al formulario
        </button>
      ) : (
        <Link
          className="text-sm font-semibold text-violet-600 dark:text-violet-300"
          to={user ? "/home" : "/"}
        >
          {user ? "← Volver a mi cuenta" : "← Volver a Planly"}
        </Link>
      )}
      <h1 className="text-3xl font-bold">Política de privacidad</h1>
      <p className="text-sm text-slate-500">
        Versión para el proyecto académico Planly · 28 de noviembre de 2026.
      </p>
      <h2 className="text-xl font-bold">Quién trata los datos</h2>
      <p>
        Planly es un calendario social desarrollado por un equipo de estudiantes
        de 42 con fines académicos. El equipo que administra esta instalación
        gestiona los datos necesarios para su funcionamiento.
      </p>
      <h2 className="text-xl font-bold">Datos que utilizamos</h2>
      <p>
        Almacenamos tu correo electrónico, nombre de usuario y nombre visible.
        Si utilizas una contraseña, guardamos su hash, no la contraseña en texto
        plano. También guardamos los datos que compartes en tu perfil, eventos,
        grupos y conversaciones, así como tus amistades, invitaciones y
        notificaciones. Las fechas y lugares de los eventos pueden revelar tus
        planes personales.
      </p>
      <h2 className="text-xl font-bold">Para qué los usamos</h2>
      <p>
        Utilizamos estos datos para identificarte, gestionar tu cuenta y tu
        calendario, facilitar la comunicación con otros usuarios y mostrar
        invitaciones y notificaciones. No los utilizamos para publicidad
        dirigida.
      </p>
      <h2 className="text-xl font-bold">Visibilidad y accesos</h2>
      <p>
        Otros usuarios pueden consultar tu nombre de usuario, nombre visible,
        avatar y biografía. La visibilidad de los eventos depende de su tipo:
        público, compartido, privado, de grupo o personal. El acceso a los
        mensajes de una conversación está restringido a sus participantes dentro
        de la aplicación. Los mensajes se almacenan en el servidor y no cuentan
        con cifrado de extremo a extremo.
      </p>
      <h2 className="text-xl font-bold">Almacenamiento y seguridad</h2>
      <p>
        Los datos se guardan en PostgreSQL y las imágenes subidas se conservan
        en el almacenamiento del servicio. La sesión utiliza una cookie HttpOnly
        y las contraseñas se protegen mediante bcrypt. En el despliegue con
        Docker, la conexión entre el navegador y el servicio utiliza HTTPS.
        Evita introducir información especialmente sensible en esta versión
        académica.
      </p>
      <h2 className="text-xl font-bold">Gestión de tus datos</h2>
      <p>
        Puedes actualizar tu nombre visible, biografía y avatar desde tu perfil,
        así como exportar tus eventos desde el calendario.
      </p>
      <p>
        Si deseas solicitar el acceso, la rectificación o la eliminación de tus
        datos personales, puedes contactar con el equipo responsable de Planly a
        través del correo electrónico{" "}
        <a
          href="mailto:kilianrdiaz@gmail.com"
          className="text-violet-600 underline dark:text-violet-300"
        >
          kilianrdiaz@gmail.com
        </a>
        . Para proteger tu privacidad, podremos solicitarte que verifiques tu
        identidad antes de tramitar la solicitud.
      </p>
      <h2 className="text-xl font-bold">Conservación y copias de seguridad</h2>
      <p>
        Los datos se conservan mientras se utilizan en la instalación académica
        y pueden perderse si se reinicializa el servicio. Las copias de
        seguridad pueden contener información anterior a una modificación o
        eliminación. Por defecto, se realizan diariamente y se conservan las
        siete copias más recientes, aunque esta configuración puede variar.
      </p>
      <h2 className="text-xl font-bold">Inicio de sesión con 42</h2>
      <p>
        Si eliges iniciar sesión con 42, se te redirige a su servicio de
        autenticación. Planly recibe los datos de identificación necesarios para
        crear o vincular tu cuenta, como el identificador de 42, el correo
        electrónico y el nombre de usuario. La autenticación en 42 se realiza a
        través de su propio servicio.
      </p>
      {!onClose && (
        <nav className="flex gap-4 text-sm">
          <Link
            className="text-violet-600 underline dark:text-violet-300"
            to="/terms"
          >
            Términos de servicio
          </Link>
        </nav>
      )}
    </article>
  );
  return onClose ? (
    content
  ) : (
    <main className="min-h-screen bg-slate-50 p-5 text-slate-900 dark:bg-slate-950 dark:text-white sm:p-10">
      {content}
    </main>
  );
}
