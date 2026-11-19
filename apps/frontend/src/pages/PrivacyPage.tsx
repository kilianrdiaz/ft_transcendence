import { Link } from "react-router-dom";
import { surface } from "../components/ui/styles";
export function PrivacyPage({ onClose }: { onClose?: () => void } = {}) {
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
          to="/"
        >
          ← Volver a Planly
        </Link>
      )}
      <h1 className="text-3xl font-bold">Política de privacidad</h1>
      <p className="text-sm text-slate-500">
        Versión para el proyecto académico Planly · 10 de noviembre de 2026.
      </p>
      <h2 className="text-xl font-bold">Quién trata los datos</h2>
      <p>
        Planly es una aplicación de calendario social desarrollada como
        ejercicio académico por un equipo de estudiantes de 42. El equipo que
        despliegue una instancia es responsable de informar a sus usuarios de su
        identidad y de ofrecer un canal de contacto antes de ponerla a
        disposición del público.
      </p>
      <h2 className="text-xl font-bold">Datos que utilizamos</h2>
      <p>
        Al registrarte almacenamos correo, nombre de usuario, nombre visible y
        un resumen criptográfico de tu contraseña. Si los proporcionas,
        guardamos también biografía, avatar, imágenes y detalles de eventos,
        invitaciones, amistades y conversaciones. Las fechas y lugares de los
        eventos pueden revelar tus planes personales.
      </p>
      <h2 className="text-xl font-bold">Para qué los usamos</h2>
      <p>
        Los datos permiten autenticarte, mostrar tu calendario, gestionar amigos
        e invitaciones, conservar mensajes y hacer funcionar las notificaciones.
        No utilizamos estos datos para publicidad dirigida en la versión
        académica.
      </p>
      <h2 className="text-xl font-bold">Visibilidad y accesos</h2>
      <p>
        Otros usuarios pueden ver tu nombre, avatar y biografía, así como los
        eventos según su visibilidad (públicos, compartidos, por invitación o
        personales). Los mensajes privados deben mostrarse únicamente a los
        participantes. El servidor almacena los mensajes: esta aplicación no
        incorpora cifrado de extremo a extremo.
      </p>
      <h2 className="text-xl font-bold">Almacenamiento y seguridad</h2>
      <p>
        Los datos se guardan en PostgreSQL y los archivos en el almacenamiento
        de la instancia. La sesión utiliza cookies HttpOnly, las contraseñas se
        almacenan con hash y las conexiones públicas deben usar HTTPS. La
        instancia académica no debe utilizarse para almacenar información
        especialmente sensible.
      </p>
      <h2 className="text-xl font-bold">Tus derechos</h2>
      <p>
        Puedes solicitar al equipo responsable de la instancia acceso,
        rectificación, exportación y supresión de tus datos. La cuenta puede
        eliminarse en el sistema cuando el backend soporte todas las
        consecuencias de esa operación; ciertas conservaciones legales podrían
        requerir una evaluación específica.
      </p>
      <h2 className="text-xl font-bold">Plazos y terceros</h2>
      <p>
        En una instalación de demostración, los datos de prueba pueden
        eliminarse al reinicializar Docker. Las instalaciones públicas deben
        definir y comunicar plazos de conservación, copias de seguridad y
        posibles destinatarios de datos. El inicio de sesión con 42 remite al
        proveedor OAuth cuando se utiliza esa opción.
      </p>
      <p className="rounded-xl bg-amber-50 p-3 text-sm text-amber-900 dark:bg-amber-950/50 dark:text-amber-200">
        Antes de un despliegue público, el equipo debe completar esta
        información con su identidad y contacto reales, periodos de retención y
        medidas efectivas. Este texto no equivale a una auditoría de
        cumplimiento del RGPD.
      </p>
      {!onClose && (
        <nav className="flex gap-4 text-sm">
          <Link
            className="text-violet-600 underline dark:text-violet-300"
            to="/terms"
          >
            Términos de servicio
          </Link>
          <Link
            className="text-violet-600 underline dark:text-violet-300"
            to="/register"
          >
            Crear cuenta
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
