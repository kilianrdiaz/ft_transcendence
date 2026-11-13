import type { EventItem } from '../../types'
import { shortDate } from '../../utils/dates'
import { surface, muted } from '../ui/styles'
const art: Record<string,string> = {
  Comida:'from-amber-300 via-orange-300 to-rose-400 dark:from-orange-700 dark:to-rose-900',
  Deporte:'from-cyan-300 via-teal-300 to-blue-400 dark:from-cyan-800 dark:to-blue-950',
  Música:'from-fuchsia-300 via-purple-400 to-indigo-500 dark:from-fuchsia-900 dark:to-indigo-950',
  Bienestar:'from-lime-200 via-emerald-300 to-teal-400 dark:from-green-800 dark:to-teal-950',
}
const emoji: Record<string,string> = {Comida:'🍕',Deporte:'🎾',Música:'🎸',Bienestar:'🧘'}
export function EventCard({event,onClick}:{event:EventItem;onClick:()=>void}) {
  return <button type="button" onClick={onClick} className={`${surface} group overflow-hidden text-left transition hover:-translate-y-1 hover:shadow-lg focus-visible:outline-2 focus-visible:outline-violet-500`}>
    <div className={`grid h-40 place-items-center overflow-hidden bg-linear-to-br ${art[event.category] ?? 'from-rose-200 to-violet-400 dark:from-violet-900 dark:to-slate-900'}`}>{event.imageUrl?<img src={event.imageUrl} alt="" className="h-full w-full object-cover transition group-hover:scale-105"/>:<span className="text-6xl drop-shadow-md transition group-hover:scale-110">{emoji[event.category] ?? '✨'}</span>}</div>
    <div className="space-y-2.5 p-4"><span className="inline-flex items-center gap-1.5 rounded-lg bg-violet-50 px-2.5 py-1 text-xs font-semibold text-violet-700 dark:bg-violet-950 dark:text-violet-200"><span className="size-2.5 rounded-full" style={{backgroundColor:event.color??'#7c3aed'}}/>{event.category}</span><h3 className="text-base font-bold text-slate-900 dark:text-white">{event.title}</h3><p className={muted}>📅 {shortDate(event.date)} · {event.time}</p><p className={muted}>📍 {event.location || 'Por confirmar'}</p><div className="border-t border-slate-100 pt-3 text-sm font-semibold text-violet-600 dark:border-slate-700 dark:text-violet-300">{event.attending ? '✓ Asistiré' : 'Ver evento →'}</div></div>
  </button>
}
