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
import { readableTextColor } from '../../utils/eventColors'
import '../../styles/calendar.css'

const plugins = [themePlugin, dayGridPlugin, timeGridPlugin, interactionPlugin]
export function SocialCalendar({ events, onEventClick, onDateClick }: { events: EventItem[]; onEventClick: (id: string) => void; onDateClick: (date: string) => void }) {
  const calendarEvents = useMemo(() => events.map(event => {
    const color = /^#[0-9a-f]{6}$/i.test(event.color) ? event.color : '#7c3aed'
    return { id: event.id, title: event.title,
      start: `${event.date}T${event.time}:00`, end: `${event.date}T${event.endTime || plusOneHour(event.time)}:00`,
      backgroundColor: color, borderColor: color, textColor: readableTextColor(color),
      extendedProps: { category: event.category } }
  }), [events])
  return <div className="social-calendar min-w-0 p-3 sm:p-6">
    <FullCalendar plugins={plugins} locale={esLocale} initialView="dayGridMonth"
      headerToolbar={{ left: 'prev,next today', center: 'title', right: 'dayGridMonth,timeGridWeek,timeGridDay' }}
      height="auto" fixedWeekCount={false} dayMaxEvents={3} nowIndicator firstDay={1}
      eventDisplay="block" events={calendarEvents}
      eventClick={info => onEventClick(info.event.id)}
      dateClick={info => onDateClick(info.dateStr.slice(0, 10))}
      eventContent={info => <div className="truncate px-1 py-0.5 text-[11px] font-semibold sm:text-xs"><span>{info.timeText && `${info.timeText} `}</span>{info.event.title}</div>}
    />
  </div>
}
