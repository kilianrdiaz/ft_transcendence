import { useApp } from '../app/AppProvider'
import { EventCard } from '../components/events/EventCard'
import { PageHeading } from '../components/ui/PageHeading'
import { EmptyState } from '../components/ui/EmptyState'
export function MyEventsPage(){
  const {events,openEvent,openCreate}=useApp()
  const mine=events.filter(e=>e.attending||e.participantStatus==='INVITED')
  return <><PageHeading title="Mis eventos" description="Tus planes guardados y aquellos a los que te has apuntado." onCreate={()=>openCreate()}/>
    {mine.length?<div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">{mine.map(event=><EventCard key={event.id} event={event} onClick={()=>openEvent(event.id)}/>)}</div>:<EmptyState message="No te has apuntado a ningún evento."/>}
  </>
}
