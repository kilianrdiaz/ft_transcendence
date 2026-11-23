import { Link } from "react-router-dom";
import { surface } from "../components/ui/styles";
export function TermsPage({ onClose }: { onClose?: () => void } = {}) {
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
      <h1 className="text-3xl font-bold">Términos de servicio</h1>
      <p className="text-sm text-slate-500">
        Versión académica · 10 de noviembre de 2026.
      </p>
      <h2 className="text-xl font-bold">Objeto del servicio</h2>
      <p>
        Planly es un calendario social para organizar planes, enviar
        invitaciones, seguir eventos y conversar con otros usuarios. Se
        desarrolla como un proyecto educativo de 42, por lo que pueden existir
        interrupciones y funciones en desarrollo.
      </p>
      <h2 className="text-xl font-bold">Cuenta y seguridad</h2>
      <p>
        Debes utilizar datos válidos, mantener tus credenciales privadas y no
        acceder a cuentas ajenas. No compartas códigos 2FA ni introduzcas datos
        especialmente sensibles en mensajes o eventos de prueba.
      </p>
      <h2 className="text-xl font-bold">Uso aceptable</h2>
      <p>
        No se permite el acoso, la suplantación de identidad, la difusión de
        contenidos ilícitos, vulnerar cuentas o publicar fotos de otras personas
        sin autorización. El organizador debe contar con permiso para compartir
        los detalles de cada evento y respetar la privacidad de sus invitados.
      </p>
      <h2 className="text-xl font-bold">Eventos y asistentes</h2>
      <p>
        El organizador controla la edición de un evento y sus invitaciones. Los
        usuarios pueden aceptar o declinar invitaciones; participar no
        constituye un compromiso comercial ni garantiza que el evento se
        celebre. Los permisos de visibilidad deben respetarse tanto en la
        interfaz como en el servidor.
      </p>
      <h2 className="text-xl font-bold">Contenido y comunicaciones</h2>
      <p>
        Los usuarios son responsables del contenido que publican y de los
        derechos sobre sus imágenes. El chat es una herramienta de comunicación,
        no un servicio de mensajería con cifrado de extremo a extremo.
      </p>
      <h2 className="text-xl font-bold">Cambios y disponibilidad</h2>
      <p>
        La instancia académica puede actualizarse o reinicializarse para
        realizar pruebas. Para un uso público, la entidad responsable deberá
        definir condiciones finales, vías de contacto, asistencia y aviso de
        cambios.
      </p>
      {!onClose && (
        <nav className="flex gap-4 text-sm">
          <Link
            className="text-violet-600 underline dark:text-violet-300"
            to="/privacy"
          >
            Política de privacidad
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
