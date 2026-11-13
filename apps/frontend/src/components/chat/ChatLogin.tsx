import { Link } from 'react-router-dom'
import { surface } from '../ui/styles'
export function ChatLogin() {
  return <section className={`${surface} mx-auto mt-8 max-w-lg p-6 sm:p-8`}><h2 className="text-2xl font-bold">Mensajes privados</h2><p className="mt-2 text-sm text-slate-500">Inicia sesión para conversar con tus amigos.</p><Link className="mt-4 inline-block text-violet-600 underline dark:text-violet-300" to="/login">Iniciar sesión</Link></section>
}
