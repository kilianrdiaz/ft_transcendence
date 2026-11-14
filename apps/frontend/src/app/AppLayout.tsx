import {Link,Outlet} from 'react-router-dom'
import {useApp} from './AppProvider'
import {Header} from '../components/layout/Header'
import {Sidebar} from '../components/layout/Sidebar'
import {EventDetailsDialog} from '../components/events/EventDetailsDialog'
import {EventFormDialog} from '../components/events/EventFormDialog'
export function AppLayout(){
 const {eventsError,eventsLoading,reloadEvents}=useApp()
 return <div className="min-h-screen bg-slate-50 font-sans text-slate-900 transition-colors dark:bg-slate-950 dark:text-slate-100 md:flex">
  <Sidebar/><main className="min-w-0 flex-1"><Header/>
   <div className="mx-auto max-w-7xl space-y-7 px-4 py-7 sm:px-7 lg:px-10">
    {eventsLoading&&<p role="status" className="text-sm text-slate-500">Sincronizando calendario…</p>}
    {eventsError&&<div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800 dark:border-rose-900 dark:bg-rose-950 dark:text-rose-200"><span>No se pudo cargar el calendario: {eventsError}</span><button type="button" onClick={()=>void reloadEvents()} className="font-semibold underline">Reintentar</button></div>}
    <Outlet/>
    <footer className="mt-8 border-t border-slate-200 pt-4 text-center text-xs text-slate-500 dark:border-slate-700"><Link to="/privacy" className="underline">Privacidad</Link><span className="mx-3">·</span><Link to="/terms" className="underline">Términos de servicio</Link><span className="mx-3">·</span><Link to="/status" className="underline">Estado del servicio</Link></footer>
   </div>
  </main><EventDetailsDialog/><EventFormDialog/>
 </div>
}
