import { NavLink } from 'react-router-dom'
import { useApp } from '../../app/AppProvider'
import { useAuth } from '../../app/AuthProvider'
import { Avatar } from '../ui/Avatar'
const navigation = [
  {to:'/home',name:'Inicio',icon:'⌂',end:true},{to:'/calendar',name:'Calendario',icon:'▦'},
  {to:'/explore',name:'Explorar',icon:'◎'},{to:'/my-events',name:'Mis eventos',icon:'▤'},
  {to:'/friends',name:'Amigos',icon:'♧'},{to:'/messages',name:'Mensajes',icon:'✉'},
  {to:'/profile',name:'Perfil',icon:'◉'},
]
export function Sidebar() {
  const {theme,toggleTheme}=useApp()
  const {user}=useAuth()
  return <aside className="flex w-full shrink-0 flex-col bg-slate-900 px-3 py-4 text-white md:sticky md:top-0 md:h-screen md:w-20 md:py-6 lg:w-60">
    <div className="mb-5 flex items-center gap-2 px-3 text-xl font-extrabold tracking-tight md:mb-10"><span className="grid size-9 place-items-center rounded-xl bg-violet-600">✦</span><span className="md:hidden lg:inline">Planly</span></div>
    <nav className="flex gap-1 overflow-x-auto pb-2 md:grid md:gap-2" aria-label="Navegación principal">
      {navigation.map(n=><NavLink key={n.to} to={n.to} end={n.end} title={n.name} className={({isActive})=>`flex shrink-0 items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium transition md:justify-center lg:justify-start ${isActive?'bg-violet-600 text-white':'text-slate-300 hover:bg-slate-800 hover:text-white'}`}><span className="text-xl" aria-hidden="true">{n.icon}</span><span className="md:hidden lg:inline">{n.name}</span></NavLink>)}
    </nav>
    <div className="mt-auto hidden pt-6 md:block"><button type="button" onClick={toggleTheme} className="flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-3 text-sm text-slate-300 hover:bg-slate-800 hover:text-white md:justify-center lg:justify-start"><span>{theme==='dark'?'☀️':'🌙'}</span><span className="hidden lg:inline">Modo {theme==='dark'?'claro':'oscuro'}</span></button><div className="mt-4 flex items-center gap-3 border-t border-slate-700 px-2 pt-4 md:justify-center lg:justify-start"><Avatar name={user?.displayName??"Invitado"} imageUrl={user?.avatarUrl}/><div className="hidden text-sm lg:block"><strong>{user?.displayName??"Invitado"}</strong><p className="text-xs text-slate-400">{user?"Chat conectado":"Chat sin sesión"}</p></div></div></div>
  </aside>
}
