import { Link } from "react-router-dom";
import { useAuth } from "../app/AuthProvider";
import { surface } from "../components/ui/styles";

export function TermsPage({ onClose }: { onClose?: () => void } = {}) {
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
      <h1 className="text-3xl font-bold">Términos de servicio</h1>
      <p className="text-sm text-slate-500">
        Versión académica · 28 de noviembre de 2026.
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
        acceder a cuentas ajenas. No compartas tus credenciales ni introduzcas
        información especialmente sensible en mensajes o eventos de prueba.
      </p>
      <h2 className="text-xl font-bold">Uso aceptable</h2>
      <p>
        No se permiten el acoso, la suplantación de identidad, la difusión de
        contenidos ilícitos, los accesos no autorizados a cuentas ni la
        publicación de fotos de otras personas sin su autorización. El
        organizador debe respetar la privacidad de sus invitados y contar con
        permiso para compartir los detalles de cada evento.
      </p>
      <h2 className="text-xl font-bold">Eventos y asistentes</h2>
      <p>
        El organizador controla la edición de un evento y sus invitaciones. Los
        usuarios pueden aceptar o rechazar invitaciones. Aceptar una invitación
        no garantiza que el evento se celebre. Respeta la visibilidad de los
        eventos y no compartas información privada sin autorización.
      </p>
      <h2 className="text-xl font-bold">Contenido y comunicaciones</h2>
      <p>
        Los usuarios son responsables del contenido que publican y de los
        derechos sobre sus imágenes. El chat es una herramienta de comunicación,
        no un servicio de mensajería con cifrado de extremo a extremo.
      </p>
      <h2 className="text-xl font-bold">Cambios y disponibilidad</h2>
      <p>
        Planly puede interrumpirse temporalmente durante las tareas de
        mantenimiento o las pruebas. Los datos de prueba pueden perderse si se
        reinicializa el servicio.
      </p>
      {!onClose && (
        <nav className="flex gap-4 text-sm">
          <Link
            className="text-violet-600 underline dark:text-violet-300"
            to="/privacy"
          >
            Política de privacidad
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
