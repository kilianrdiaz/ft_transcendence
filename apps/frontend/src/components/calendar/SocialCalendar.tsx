import { useMemo } from 'react'
import FullCalendar from '@fullcalendar/react'
import themePlugin from '@fullcalendar/react/themes/monarch'
import dayGridPlugin from '@fullcalendar/react/daygrid'
import timeGridPlugin from '@fullcalendar/react/timegrid'
import interactionPlugin from '@fullcalendar/react/interaction'
import esLocale from '@fullcalendar/react/locales/es'
import '@fullcalendar/react/skeleton.css'
import '@fullcalendar/react/themes/monarch/theme.css'
import '@fullcalendar/react/themes/monarch/palettes/purple.css'
import type { EventItem } from '../../types'
import { plusOneHour } from '../../utils/dates'
import '../../styles/calendar.css'

const plugins=[themePlugin,dayGridPlugin,timeGridPlugin,interactionPlugin]
const colors: Record<string,string>={Comida:'#e48b46',Deporte:'#16a7a3',Música:'#9964ed',Bienestar:'#24a778',Otros:'#6975b5'}
/** Componente aislado: sustituir FullCalendar no afecta al modelo ni a las páginas. */
export function SocialCalendar({events,onEventClick,onDateClick}:{events:EventItem[];onEventClick:(id:string)=>void;onDateClick:(date:string)=>void}) {
  const calendarEvents=useMemo(()=>events.map(event=>({
    id:event.id,title:event.title,
    start:`${event.date}T${event.time}:00`,
    end:`${event.date}T${event.endTime||plusOneHour(event.time)}:00`,
    backgroundColor:event.color??colors[event.category]??colors.Otros,
    borderColor:'transparent',textColor:'#ffffff',
    extendedProps:{category:event.category},
  })),[events])
  return <div className="social-calendar min-w-0 p-3 sm:p-6">
    <FullCalendar
      plugins={plugins}
      locale={esLocale}
      initialView="dayGridMonth"
      headerToolbar={{left:'prev,next today',center:'title',right:'dayGridMonth,timeGridWeek,timeGridDay'}}
      height="auto"
      fixedWeekCount={false}
      dayMaxEvents={3}
      nowIndicator
      firstDay={1}
      eventDisplay="block"
      events={calendarEvents}
      eventClick={info=>onEventClick(info.event.id)}
      dateClick={info=>onDateClick(info.dateStr.slice(0,10))}
      eventContent={info=><div className="truncate px-1 py-0.5 text-[11px] font-semibold sm:text-xs">{info.timeText && <span className="mr-1 opacity-90">{info.timeText}</span>}{info.event.title}</div>}
    />
  </div>
}
