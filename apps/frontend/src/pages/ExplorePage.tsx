import { useApp } from '../app/AppProvider'
import { categories } from '../data/mockData'
import { EventCard } from '../components/events/EventCard'
import { PageHeading } from '../components/ui/PageHeading'
import { EmptyState } from '../components/ui/EmptyState'
export function ExplorePage(){
  const {events,openEvent,openCreate,search,category,setCategory}=useApp()
  const filtered=events.filter(e=>e.visibility==='PUBLIC'&&(category==='Todos'||e.category===category)&&`${e.title} ${e.location}`.toLowerCase().includes(search.toLowerCase()))
  return <><PageHeading title="Explorar eventos" description="Descubre nuevos planes y eventos públicos." onCreate={()=>openCreate()}/>
    <div className="flex flex-wrap gap-2">{categories.map(c=><button type="button" key={c} onClick={()=>setCategory(c)} className={`cursor-pointer rounded-full border px-4 py-2 text-sm font-semibold transition ${category===c?'border-violet-600 bg-violet-600 text-white dark:border-violet-500 dark:bg-violet-500':'border-slate-200 bg-white text-slate-700 hover:border-violet-300 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'}`}>{c}</button>)}</div>
    {filtered.length?<div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">{filtered.map(event=><EventCard key={event.id} event={event} onClick={()=>openEvent(event.id)}/>)}</div>:<EmptyState message="No hay eventos públicos que coincidan con tu búsqueda."/>}
  </>
}
