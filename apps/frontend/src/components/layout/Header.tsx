import { useApp } from '../../app/AppProvider'
import { useAuth } from '../../app/AuthProvider'
import { Link } from 'react-router-dom'
import { Avatar } from '../ui/Avatar'
import { secondary } from '../ui/styles'
import { NotificationsBell } from './NotificationsBell'
export function Header() {
  const { theme, toggleTheme, search, setSearch } = useApp()
  const { user, logout } = useAuth()
  return <header className="flex items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 py-4 dark:border-slate-800 dark:bg-slate-900 sm:px-7 lg:px-10">
    <label className="flex min-w-0 w-full max-w-md items-center gap-2 rounded-xl bg-slate-100 px-3 py-2 dark:bg-slate-800"><span className="text-slate-400">⌕</span><span className="sr-only">Buscar eventos</span><input className="w-full min-w-0 bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-400 dark:text-white" placeholder="Buscar eventos o lugares..." value={search} onChange={e => setSearch(e.target.value)} /></label>
    <div className="flex items-center gap-2 sm:gap-3"><button type="button" className={secondary} onClick={toggleTheme} aria-label={theme === 'dark' ? 'Activar modo claro' : 'Activar modo oscuro'} title="Cambiar tema">{theme === 'dark' ? '☀️' : '🌙'}</button>
      {user ? <><NotificationsBell /><span className="hidden text-xs font-semibold sm:block">{user.displayName}</span><button type="button" onClick={() => void logout()} className="text-xs text-violet-600 dark:text-violet-300">Salir</button><Link to="/profile" aria-label="Mi perfil"><Avatar name={user.displayName} imageUrl={user.avatarUrl} /></Link></>
        : <Link className="rounded-lg bg-violet-600 px-3 py-2 text-xs font-semibold text-white" to="/login">Entrar</Link>}
    </div>
  </header>
}
